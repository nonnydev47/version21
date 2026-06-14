import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const transactionRoomId = searchParams.get("transactionRoomId");
    const checkOutgoing = searchParams.get("checkOutgoing") === "true";

    if (!transactionRoomId) {
      return NextResponse.json(
        { error: "Missing transactionRoomId" },
        { status: 400 }
      );
    }

    // Verify user is a participant
    const transactionRoom = await prismadb.transactionChatRoom.findUnique({
      where: { id: transactionRoomId },
      include: {
        participants: {
          include: { user: true },
        },
      },
    });

    if (!transactionRoom) {
      return NextResponse.json(
        { error: "Transaction room not found" },
        { status: 404 }
      );
    }

    const participant = transactionRoom.participants.find(
      (p) => p.user.id === user.id
    );

    if (!participant) {
      return NextResponse.json(
        { error: "Not a participant in this transaction" },
        { status: 403 }
      );
    }

    // Get all messages for this room
    const messages = await prismadb.transactionMessage.findMany({
      where: {
        transactionChatRoomId: transactionRoomId,
        // If checking outgoing: messages sent BY user, otherwise: messages TO user
        ...(checkOutgoing
          ? { senderId: participant.userId }
          : { recipientId: participant.userId }),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Parse price negotiation requests
    const priceRequests = messages
      .filter((msg) => {
        try {
          const content = JSON.parse(msg.content);
          return (
            content.type === "PRICE_NEGOTIATION_REQUEST" &&
            content.status === "PENDING"
          );
        } catch {
          return false;
        }
      })
      .map((msg) => {
        const content = JSON.parse(msg.content);
        return {
          id: msg.id,
          proposedPrice: content.proposedPrice,
          proposedUpsellPrice: content.proposedUpsellPrice, // Include buyer price for upsells
          reason: content.reason,
          requestedBy: content.requestedBy,
          requestedByUserId: content.requestedByUserId,
          timestamp: content.timestamp,
          messageId: msg.id,
        };
      });

    return NextResponse.json({
      priceRequests: priceRequests.length > 0 ? [priceRequests[0]] : [], // Return only the latest pending request
      hasPendingRequest: priceRequests.length > 0, // Boolean for quick check
    });
  } catch (error) {
    console.error("Error fetching price requests:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
