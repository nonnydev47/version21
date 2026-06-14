import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      transactionRoomId,
      negotiationId,
      proposedPrice,
      proposedUpsellPrice,
      transactionType,
    } = await req.json();

    if (!transactionRoomId || !negotiationId || !proposedPrice) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Fetch the transaction room with all necessary relations
    const transactionRoom = await prismadb.transactionChatRoom.findUnique({
      where: { id: transactionRoomId },
      include: {
        participants: {
          include: { user: true },
        },
        upsell: true,
        resell: true,
        buy: {
          include: { content: true },
        },
      },
    });

    if (!transactionRoom) {
      return NextResponse.json(
        { error: "Transaction room not found" },
        { status: 404 }
      );
    }

    // Verify the user is a participant
    const participant = transactionRoom.participants.find(
      (p) => p.user.clerkId === user.id
    );

    if (!participant) {
      return NextResponse.json(
        { error: "Not authorized for this transaction" },
        { status: 403 }
      );
    }

    // Verify the user has permission to accept (Vendor or Upseller)
    if (!["VENDOR", "UPSELLER"].includes(participant.role)) {
      return NextResponse.json(
        { error: "You don't have permission to accept price offers" },
        { status: 403 }
      );
    }

    // Fetch the negotiation to verify it exists and is pending
    const negotiation = await prismadb.priceNegotiation.findUnique({
      where: { id: negotiationId },
    });

    if (!negotiation) {
      return NextResponse.json(
        { error: "Negotiation not found" },
        { status: 404 }
      );
    }

    if (negotiation.status !== "PENDING") {
      return NextResponse.json(
        { error: "This negotiation is no longer pending" },
        { status: 400 }
      );
    }

    // Update the transaction room prices based on transaction type
    if (transactionType === "Upsell" && transactionRoom.upsell) {
      const updateData: any = {
        originalPrice: proposedPrice, // Vendor's share
      };

      // If upsellPrice is provided, update it too
      if (proposedUpsellPrice !== undefined && proposedUpsellPrice !== null) {
        updateData.upsellPrice = proposedUpsellPrice; // Buyer pays
      }

      await prismadb.upsell.update({
        where: { id: transactionRoom.upsell.id },
        data: updateData,
      });
    } else if (transactionType === "Resell" && transactionRoom.resell) {
      const originalPrice = transactionRoom.resell.originalPrice;
      const newCommission = proposedPrice - originalPrice;

      await prismadb.resell.update({
        where: { id: transactionRoom.resell.id },
        data: {
          commission: newCommission,
        },
      });
    } else if (transactionType === "Buy" && transactionRoom.buy?.contentId) {
      await prismadb.content.update({
        where: { id: transactionRoom.buy.contentId },
        data: {
          price: proposedPrice,
        },
      });
    }

    // Mark the negotiation as APPROVED
    await prismadb.priceNegotiation.update({
      where: { id: negotiationId },
      data: {
        status: "APPROVED",
        updatedAt: new Date(),
      },
    });

    // Find key participants
    const proposer = transactionRoom.participants.find(
      (p) => p.userId === negotiation.proposedByUserId
    );
    const buyer = transactionRoom.participants.find((p) => p.role === "BUYER");
    const vendor = transactionRoom.participants.find(
      (p) => p.role === "VENDOR"
    );
    const upseller = transactionRoom.participants.find(
      (p) => p.role === "UPSELLER"
    );

    // Build role-specific system messages
    const buyerPays = proposedUpsellPrice ?? proposedPrice;
    const vendorGets = proposedPrice;
    const upsellerMargin = buyerPays - vendorGets;

    const buyerMessage = `💰 Price adjusted to ₦${buyerPays.toLocaleString()}`;
    const vendorMessage = `💰 Price adjusted. Vendor gets ₦${vendorGets.toLocaleString()}`;
    const upsellerMessage = `💰 Price adjusted:\n• Vendor gets: ₦${vendorGets.toLocaleString()}\n• Buyer pays: ₦${buyerPays.toLocaleString()}\n• Upseller margin: ₦${upsellerMargin.toLocaleString()}`;

    // Explicit self-message so the accepter sees a clear confirmation
    const selfMessage =
      participant.role === "VENDOR"
        ? `💰 You accepted the offer of ₦${vendorGets.toLocaleString()}`
        : `💰 You accepted the offer. Buyer pays ₦${buyerPays.toLocaleString()}, vendor gets ₦${vendorGets.toLocaleString()}`;

    const defaultMessage = `💰 Price adjusted to ₦${vendorGets.toLocaleString()}`;

    const sendMessage = async (recipientId: string, content: string) => {
      await prismadb.transactionMessage.create({
        data: {
          content,
          senderId: participant.userId,
          recipientId,
          transactionChatRoomId: transactionRoomId,
        },
      });
    };

    // Always notify the accepter (sender) with a self-targeted confirmation
    await sendMessage(participant.userId, selfMessage);
    // Notify accepter (self)
    await prismadb.notification.create({
      data: {
        recipientId: participant.userId,
        title: "Transaction Update",
        message: selfMessage,
        link: `/circles/checkout?room=${transactionRoomId}`,
        type: "transaction_message",
        isRead: false,
      },
    });

    // Send to proposer based on their role
    if (proposer) {
      if (transactionType === "Upsell") {
        if (proposer.role === "VENDOR") {
          await sendMessage(proposer.userId, vendorMessage);
          await prismadb.notification.create({
            data: {
              recipientId: proposer.userId,
              title: "Transaction Update",
              message: vendorMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        } else if (proposer.role === "UPSELLER") {
          await sendMessage(proposer.userId, upsellerMessage);
          await prismadb.notification.create({
            data: {
              recipientId: proposer.userId,
              title: "Transaction Update",
              message: upsellerMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        } else if (proposer.role === "BUYER") {
          await sendMessage(proposer.userId, buyerMessage);
          await prismadb.notification.create({
            data: {
              recipientId: proposer.userId,
              title: "Transaction Update",
              message: buyerMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        } else {
          await sendMessage(proposer.userId, defaultMessage);
          await prismadb.notification.create({
            data: {
              recipientId: proposer.userId,
              title: "Transaction Update",
              message: defaultMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        }
      } else {
        await sendMessage(proposer.userId, defaultMessage);
        await prismadb.notification.create({
          data: {
            recipientId: proposer.userId,
            title: "Transaction Update",
            message: defaultMessage,
            link: `/circles/checkout?room=${transactionRoomId}`,
            type: "transaction_message",
            isRead: false,
          },
        });
      }
    }

    // Notify other participants (excluding the sender to avoid duplicates)
    const recipientSet = new Set<string>();
    recipientSet.add(participant.userId);
    if (proposer) recipientSet.add(proposer.userId);

    const maybeSend = async (roleParticipant: any, message: string) => {
      if (roleParticipant && !recipientSet.has(roleParticipant.userId)) {
        recipientSet.add(roleParticipant.userId);
        await sendMessage(roleParticipant.userId, message);
        await prismadb.notification.create({
          data: {
            recipientId: roleParticipant.userId,
            title: "Transaction Update",
            message,
            link: `/circles/checkout?room=${transactionRoomId}`,
            type: "transaction_message",
            isRead: false,
          },
        });
      }
    };

    if (transactionType === "Upsell") {
      await maybeSend(buyer, buyerMessage);
      await maybeSend(vendor, vendorMessage);
      await maybeSend(upseller, upsellerMessage);
    } else {
      // Non-upsell: simple price adjusted message to all roles
      await maybeSend(buyer, defaultMessage);
      await maybeSend(vendor, defaultMessage);
      await maybeSend(upseller, defaultMessage);
    }

    return NextResponse.json({
      success: true,
      message: "Price offer accepted successfully",
      updatedPrices: {
        originalPrice: proposedPrice,
        upsellPrice: proposedUpsellPrice || proposedPrice,
      },
    });
  } catch (error) {
    console.error("[ACCEPT_PRICE_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
