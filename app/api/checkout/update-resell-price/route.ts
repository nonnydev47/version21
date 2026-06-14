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

    const userId = user.id;

    const { transactionRoomId, proposedPrice, reason, trueCommission } =
      await req.json();

    if (!transactionRoomId || trueCommission == 0 || proposedPrice == null) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const transactionRoom = await prismadb.transactionChatRoom.findUnique({
      where: { id: transactionRoomId },
      include: {
        participants: { include: { user: true } },
        resell: true,
        upsell: true,
        buy: true,
      },
    });

    if (!transactionRoom) {
      return NextResponse.json(
        { error: "Transaction room not found" },
        { status: 404 }
      );
    }

    const participant = transactionRoom.participants.find(
      (p) => p.user.id === userId
    );
    if (!participant) {
      return NextResponse.json(
        { error: "Not authorized for this transaction" },
        { status: 403 }
      );
    }

    // Only vendor may directly adjust resell price
    if (participant.role !== "VENDOR") {
      return NextResponse.json(
        { error: "Only vendor may adjust resell price" },
        { status: 403 }
      );
    }

    if (!transactionRoom.resell) {
      return NextResponse.json(
        { error: "No resell data for this transaction" },
        { status: 400 }
      );
    }

    const originalPrice = transactionRoom.resell.originalPrice || 0;
    console.log("proposedPrice", proposedPrice, "originalPrice", originalPrice);
    const buyerPays = proposedPrice;
    if (isNaN(buyerPays) || buyerPays <= 0) {
      return NextResponse.json(
        { error: "Invalid proposed price" },
        { status: 400 }
      );
    }

    await prismadb.resell.update({
      where: { id: transactionRoom.resell.id },
      data: {
        resellFinalPrice: proposedPrice,
      },
    });

    // create system messages to notify participants
    const buyMessage = `💰The vendor has adjusted the price to ₦${buyerPays.toLocaleString()}`;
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

    // notify accepter (self)
    await sendMessage(
      participant.userId,
      `💰 You adjusted the price to ₦${buyerPays.toLocaleString()}`
    );

    // Notify self
    await prismadb.notification.create({
      data: {
        recipientId: participant.userId,
        title: "Transaction Update",
        message: `You adjusted the price to ₦${buyerPays.toLocaleString()}`,
        link: `/circles/checkout?room=${transactionRoomId}`,
        type: "transaction_message",
        isRead: false,
      },
    });

    // notify all other participants
    for (const p of transactionRoom.participants) {
      if (p.userId === participant.userId) continue;
      await sendMessage(p.userId, buyMessage);
      await prismadb.notification.create({
        data: {
          recipientId: p.userId,
          title: "Transaction Update",
          message: buyMessage,
          link: `/circles/checkout?room=${transactionRoomId}`,
          type: "transaction_message",
          isRead: false,
        },
      });
    }

    // Compute buyer-facing price using preserved commission semantics
    let computedBuyerPays = buyerPays;

    return NextResponse.json({
      success: true,
      updatedPrices: {
        originalPrice,
        buyerPays: computedBuyerPays,
      },
    });
  } catch (error) {
    console.error("[UPDATE_RESELL_PRICE_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
