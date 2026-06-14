import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get("roomId");
  const after = searchParams.get("after");

  if (!roomId) {
    return NextResponse.json({ error: "Room ID required" }, { status: 400 });
  }

  const messages = await prismadb.transactionMessage.findMany({
    where: {
      transactionChatRoomId: roomId,
      ...(after && { createdAt: { gt: new Date(after) } }),
    },
    include: {
      sender: {
        select: { id: true, username: true },
      },
      recipient: {
        select: { id: true, username: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ messages }, { status: 200 });
}
