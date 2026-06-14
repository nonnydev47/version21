"use server";

import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";
import { z } from "zod";

const createPriceNegotiationSchema = z.object({
  transactionChatRoomId: z.string().min(1, "Transaction room ID is required"),
  proposedPrice: z.number().int().positive("Proposed price must be positive"),
  proposedUpsellPrice: z
    .number()
    .int()
    .positive("Proposed upsell price must be positive")
    .optional(),
  reason: z
    .string()
    .min(1, "Reason is required")
    .max(500, "Reason must be less than 500 characters"),
});

type CreatePriceNegotiationInput = z.infer<typeof createPriceNegotiationSchema>;

export const createPriceNegotiation = async (
  data: CreatePriceNegotiationInput
) => {
  try {
    // Validate with Zod
    const parsed = createPriceNegotiationSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.flatten().fieldErrors,
        negotiation: null,
      };
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        error: "User not found",
        negotiation: null,
      };
    }

    // Verify user is a participant in the transaction room
    const transactionRoom = await prismadb.transactionChatRoom.findUnique({
      where: { id: parsed.data.transactionChatRoomId },
      include: {
        participants: true,
      },
    });

    if (!transactionRoom) {
      return {
        success: false,
        error: "Transaction room not found",
        negotiation: null,
      };
    }

    const isParticipant = transactionRoom.participants.some(
      (p) => p.userId === user.id
    );

    if (!isParticipant) {
      return {
        success: false,
        error: "Not a participant in this transaction",
        negotiation: null,
      };
    }

    // Check if user already has a pending price negotiation
    const existingPending = await prismadb.priceNegotiation.findFirst({
      where: {
        transactionChatRoomId: parsed.data.transactionChatRoomId,
        proposedByUserId: user.id,
        status: "PENDING",
      },
    });

    if (existingPending) {
      return {
        success: false,
        error:
          "You already have a pending price proposal. Please wait for a response or cancel it first.",
        negotiation: null,
      };
    }

    // Create the price negotiation
    const negotiation = await prismadb.priceNegotiation.create({
      data: {
        transactionChatRoomId: parsed.data.transactionChatRoomId,
        proposedByUserId: user.id,
        proposedPrice: parsed.data.proposedPrice,
        proposedUpsellPrice: parsed.data.proposedUpsellPrice,
        reason: parsed.data.reason,
        status: "PENDING",
      },
      include: {
        proposedBy: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
          },
        },
      },
    });

    return {
      success: true,
      error: null,
      negotiation,
    };
  } catch (error) {
    console.error("Error creating price negotiation:", error);
    return {
      success: false,
      error: "Failed to create price proposal",
      negotiation: null,
    };
  }
};
