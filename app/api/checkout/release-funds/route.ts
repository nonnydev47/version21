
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

    const { transactionRoomId, transactionType } = await req.json();

    if (!transactionRoomId) {
      return NextResponse.json(
        { error: "Missing transactionRoomId" },
        { status: 400 }
      );
    }

    // Verify the user is the buyer in this transaction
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

    if (!participant || participant.role !== "BUYER") {
      return NextResponse.json(
        { error: "Only buyers can release funds" },
        { status: 403 }
      );
    }

    // Find the latest successful payment
    const payment = await prismadb.payment.findFirst({
      where: {
        transactionChatRoomId: transactionRoomId,
        status: { in: ["success", "completed", "verified"] },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "No successful payment found for this transaction" },
        { status: 400 }
      );
    }

    // Create a system message for fund release
    await prismadb.transactionMessage.create({
      data: {
        content: `💸 Buyer has released funds for the vendor. Payment reference: ${payment.reference}`,
        senderId: participant.userId,
        recipientId:
          transactionRoom.participants.find((p) => p.role !== "BUYER")
            ?.userId || transactionRoom.participants[0].userId,
        transactionChatRoomId: transactionRoomId,
      },
    });

    // Notify all non-buyer participants
    for (const p of transactionRoom.participants) {
      if (p.role !== "BUYER") {
        await prismadb.notification.create({
          data: {
            recipientId: p.userId,
            title: "Transaction Update",
            message: `Funds have been released by the buyer. Payment reference: ${payment.reference}`,
            link: `/circles/checkout?room=${transactionRoomId}`,
            type: "transaction_message",
            isRead: false,
          },
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Funds released successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[RELEASE_FUNDS_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
