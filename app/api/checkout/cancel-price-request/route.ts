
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
      userId,
      cancelOthersRequest,
      targetUserId,
      cancelAllPending,
    } = await req.json();

    if (!transactionRoomId) {
      return NextResponse.json(
        { error: "Missing transactionRoomId" },
        { status: 400 }
      );
    }

    // If cancelAllPending, only require transactionRoomId (for enforcing single offer rule)
    if (!cancelAllPending && !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify the user is part of the transaction room (skip if cancelAllPending)
    if (!cancelAllPending) {
      const participant = await prismadb.transactionParticipant.findFirst({
        where: {
          transactionChatRoomId: transactionRoomId,
          userId: userId,
          user: {
            id: user.id,
          },
        },
      });

      if (!participant) {
        return NextResponse.json(
          { error: "Not authorized for this transaction" },
          { status: 403 }
        );
      }
    }

    // Handle different cancellation scenarios
    let whereClause: any = {
      transactionChatRoomId: transactionRoomId,
      status: "PENDING",
    };

    if (cancelAllPending) {
      // Single offer rule: cancel ALL pending negotiations (enforce one offer at a time)
      whereClause = {
        transactionChatRoomId: transactionRoomId,
        status: "PENDING",
      };
    } else if (cancelOthersRequest && targetUserId) {
      // Cancel another user's pending requests (mark as REJECTED so they see their offer was rejected)
      whereClause = {
        transactionChatRoomId: transactionRoomId,
        proposedByUserId: targetUserId,
        status: "PENDING",
      };
    } else {
      // Cancel user's own pending requests (mark as CANCELLED)
      whereClause = {
        transactionChatRoomId: transactionRoomId,
        proposedByUserId: userId,
        status: "PENDING",
      };
    }

    const status =
      cancelAllPending || cancelOthersRequest ? "REJECTED" : "CANCELLED";

    const updatedNegotiations = await prismadb.priceNegotiation.updateMany({
      where: whereClause,
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    // Notify all affected users (proposers of cancelled negotiations)
    if (updatedNegotiations.count > 0) {
      const cancelledNegotiations = await prismadb.priceNegotiation.findMany({
        where: whereClause,
      });
      for (const neg of cancelledNegotiations) {
        await prismadb.notification.create({
          data: {
            recipientId: neg.proposedByUserId,
            title: "Transaction Update",
            message: `Your price negotiation request was ${status === "REJECTED" ? "rejected" : "cancelled"
              }.`,
            link: `/circles/checkout?room=${transactionRoomId}`,
            type: "transaction_message",
            isRead: false,
          },
        });
      }
    }
    return NextResponse.json({
      success: true,
      message: "Price requests cancelled successfully",
      updatedCount: updatedNegotiations.count,
    });
  } catch (error) {
    console.error("[CANCEL_PRICE_REQUEST_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
