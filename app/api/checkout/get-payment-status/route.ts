import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

export async function GET(req: NextRequest) {
  try {
    const roomId = req.nextUrl.searchParams.get("roomId");

    if (!roomId) {
      return NextResponse.json(
        { error: "Missing roomId parameter" },
        { status: 400 }
      );
    }

    // Find the latest payment for this transaction room
    const payment = await prismadb.payment.findFirst({
      where: {
        transactionChatRoomId: roomId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!payment) {
      return NextResponse.json({ payment: null }, { status: 200 });
    }

    return NextResponse.json(
      {
        payment: {
          id: payment.id,
          status: payment.status,
          reference: payment.reference,
          createdAt: payment.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET_PAYMENT_STATUS_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
