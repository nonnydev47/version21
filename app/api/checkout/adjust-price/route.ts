import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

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
      transactionType,
      newPrice,
      newUpsellPrice, // For upsell transactions, the price buyer will pay
      reason,
      requestedBy,
      isApproval,
    } = await req.json();

    if (
      !transactionRoomId ||
      !transactionType ||
      !newPrice ||
      !reason ||
      !requestedBy
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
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

    const participant = transactionRoom.participants.find(
      (p) => p.user.clerkId === user.id
    );

    if (!participant) {
      return NextResponse.json(
        { error: "Not a participant in this transaction" },
        { status: 403 }
      );
    }

    // Check if user has permission
    if (!["VENDOR", "UPSELLER", "RESELLER"].includes(participant.role)) {
      return NextResponse.json(
        { error: "You don't have permission to adjust prices" },
        { status: 403 }
      );
    }

    // If vendor is approving, update the price directly
    if (isApproval && participant.role === "VENDOR") {
      if (transactionType === "Upsell" && transactionRoom.upsell) {
        // For upsell: newPrice = vendor's share (originalPrice), newUpsellPrice = buyer pays
        const updateData: any = {
          originalPrice: newPrice,
        };

        // If upsellPrice is provided, update it too
        if (newUpsellPrice !== undefined && newUpsellPrice !== null) {
          updateData.upsellPrice = newUpsellPrice;
        }

        await prismadb.upsell.update({
          where: { id: transactionRoom.upsell.id },
          data: updateData,
        });

        // Log the price change
        const priceMessage = newUpsellPrice
          ? `💰 Prices updated - Vendor gets: ₦${newPrice.toLocaleString()}, Buyer pays: ₦${newUpsellPrice.toLocaleString()}. Reason: ${reason}`
          : `💰 Vendor price updated to ₦${newPrice.toLocaleString()}. Reason: ${reason}`;

        const buyerParticipant = transactionRoom.participants.find(
          (p) => p.role === "BUYER"
        );
        await prismadb.transactionMessage.create({
          data: {
            content: priceMessage,
            senderId: participant.userId,
            recipientId: buyerParticipant?.userId || participant.userId,
            transactionChatRoomId: transactionRoomId,
          },
        });
        // Notify buyer
        if (buyerParticipant) {
          await prismadb.notification.create({
            data: {
              recipientId: buyerParticipant.userId,
              title: "Transaction Update",
              message: priceMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        }
      } else if (transactionType === "Resell" && transactionRoom.resell) {
        // For resell, update the commission to achieve the new total price
        const originalPrice = transactionRoom.resell.originalPrice;
        const newCommission = newPrice - originalPrice;

        await prismadb.resell.update({
          where: { id: transactionRoom.resell.id },
          data: {
            commission: newCommission,
          },
        });

        const buyerParticipant = transactionRoom.participants.find(
          (p) => p.role === "BUYER"
        );
        const resellMessage = `💰 Price updated to ₦${newPrice.toLocaleString()} by vendor. Reason: ${reason}`;
        await prismadb.transactionMessage.create({
          data: {
            content: resellMessage,
            senderId: participant.userId,
            recipientId: buyerParticipant?.userId || participant.userId,
            transactionChatRoomId: transactionRoomId,
          },
        });
        // Notify buyer
        if (buyerParticipant) {
          await prismadb.notification.create({
            data: {
              recipientId: buyerParticipant.userId,
              title: "Transaction Update",
              message: resellMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        }
      } else if (transactionType === "Buy" && transactionRoom.buy) {
        if (!transactionRoom.buy.contentId) {
          return NextResponse.json(
            { error: "Content ID not found" },
            { status: 400 }
          );
        }

        await prismadb.content.update({
          where: { id: transactionRoom.buy.contentId },
          data: {
            price: newPrice,
          },
        });

        const buyerParticipant = transactionRoom.participants.find(
          (p) => p.role === "BUYER"
        );
        const buyMessage = `💰 Price updated to ₦${newPrice.toLocaleString()} by vendor. Reason: ${reason}`;
        await prismadb.transactionMessage.create({
          data: {
            content: buyMessage,
            senderId: participant.userId,
            recipientId: buyerParticipant?.userId || participant.userId,
            transactionChatRoomId: transactionRoomId,
          },
        });
        // Notify buyer
        if (buyerParticipant) {
          await prismadb.notification.create({
            data: {
              recipientId: buyerParticipant.userId,
              title: "Transaction Update",
              message: buyMessage,
              link: `/circles/checkout?room=${transactionRoomId}`,
              type: "transaction_message",
              isRead: false,
            },
          });
        }
      }

      return NextResponse.json({
        success: true,
        message: "Price updated successfully",
      });
    }

    // Determine recipient based on who is requesting
    // If UPSELLER is requesting, send to VENDOR
    // If VENDOR is counter-offering, send to UPSELLER
    let recipientParticipant;
    if (participant.role === "UPSELLER") {
      recipientParticipant = transactionRoom.participants.find(
        (p) => p.role === "VENDOR"
      );
    } else if (participant.role === "VENDOR") {
      recipientParticipant = transactionRoom.participants.find(
        (p) => p.role === "UPSELLER"
      );
    } else {
      recipientParticipant = transactionRoom.participants.find(
        (p) => p.role === "VENDOR"
      );
    }

    if (!recipientParticipant) {
      return NextResponse.json(
        { error: "Recipient not found in transaction" },
        { status: 404 }
      );
    }

    // Store the pending price change request as a special system message
    await prismadb.transactionMessage.create({
      data: {
        content: JSON.stringify({
          type: "PRICE_NEGOTIATION_REQUEST",
          proposedPrice: newPrice, // vendor's share (originalPrice)
          proposedUpsellPrice: newUpsellPrice, // buyer pays (upsellPrice)
          reason: reason,
          requestedBy: participant.role,
          requestedByUserId: participant.userId,
          status: "PENDING",
          timestamp: new Date().toISOString(),
        }),
        senderId: participant.userId,
        recipientId: recipientParticipant.userId,
        transactionChatRoomId: transactionRoomId,
      },
    });

    // Note: Visible message is now sent from the frontend
    // to allow for custom formatting
    // Notify recipient of negotiation request
    await prismadb.notification.create({
      data: {
        recipientId: recipientParticipant.userId,
        title: "Transaction Update",
        message:
          "You have a new price negotiation request in your transaction.",
        link: `/circles/checkout?room=${transactionRoomId}`,
        type: "transaction_message",
        isRead: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Price change request sent to vendor",
    });
  } catch (error) {
    console.error("Error adjusting price:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
