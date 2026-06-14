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

    if (!transactionRoomId) {
      return NextResponse.json(
        { error: "Missing transactionRoomId" },
        { status: 400 }
      );
    }

    // Verify user is a participant in the transaction room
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
      (p) => p.userId === user.id
    );

    if (!participant) {
      return NextResponse.json(
        { error: "Not a participant in this transaction" },
        { status: 403 }
      );
    }

    // Get all pending price negotiations for this room
    const priceNegotiations = await prismadb.priceNegotiation.findMany({
      where: {
        transactionChatRoomId: transactionRoomId,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      priceNegotiations,
      hasPendingRequest: priceNegotiations.length > 0,
    });
  } catch (error) {
    console.error("Error fetching price negotiations:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
