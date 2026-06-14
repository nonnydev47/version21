import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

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
    const roomId = searchParams.get("roomId");
    if (!roomId) {
      return NextResponse.json({ error: "Room ID required" }, { status: 400 });
    }

    const transactionRoom = await prismadb.transactionChatRoom.findUnique({
      where: { id: roomId },
      include: {
        resell: true,
        participants: true,
      },
    });

    if (!transactionRoom || !transactionRoom.resell) {
      return NextResponse.json({ error: "Resell not found" }, { status: 404 });
    }

    // Only allow participants to view
    const isParticipant = transactionRoom.participants?.some(
      (p: any) => p.userId === user.id
    );
    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Return only the resell fields needed for price update
    const {
      originalPrice,
      fixedCommission,
      commission,
      commissionType,
      resellFinalPrice,
    } = transactionRoom.resell;
    return NextResponse.json({
      resell: {
        originalPrice,
        fixedCommission,
        commission,
        commissionType,
        resellFinalPrice,
      },
    });
  } catch (error) {
    console.error("[GET_RESELL_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
