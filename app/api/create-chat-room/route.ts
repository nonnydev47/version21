import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { upsellId, resellId, buyId } = await req.json();
    if (!upsellId && !resellId && !buyId) {
      return NextResponse.json(
        { error: "No valid ID provided" },
        { status: 400 }
      );
    }

    let room: any = null;
    let participantIds: string[] = [];
    try {
      if (upsellId) {
        const upsell = await prismadb.upsell.findUnique({
          where: { id: upsellId },
          include: { upseller: true, content: { include: { user: true } } },
        });
        if (!upsell) throw new Error("Upsell not found");
        room = await prismadb.transactionChatRoom.create({
          data: {
            upsellId: upsell.id,
            participants: {
              create: [
                { userId: user.id, role: "BUYER" },
                { userId: upsell.upsellerId, role: "UPSELLER" },
                { userId: upsell.content.userId, role: "VENDOR" },
              ],
            },
          },
        });
        participantIds = [
          user.id,
          upsell.upsellerId,
          upsell.content.userId,
        ];
      } else if (resellId) {
        const resell = await prismadb.resell.findUnique({
          where: { id: resellId },
          include: { reseller: true, content: { include: { user: true } } },
        });
        if (!resell) throw new Error("Resell not found");
        room = await prismadb.transactionChatRoom.create({
          data: {
            resellId: resell.id,
            participants: {
              create: [
                { userId: user.id, role: "BUYER" },
                { userId: resell.content.userId, role: "VENDOR" },
              ],
            },
          },
        });
        participantIds = [user.id, resell.content.userId];
      } else if (buyId) {
        const buy = await prismadb.buy.findUnique({
          where: { id: buyId },
          include: { buyCustomer: true, content: { include: { user: true } } },
        });
        if (!buy || !buy.content) throw new Error("Buy not found");
        room = await prismadb.transactionChatRoom.create({
          data: {
            buyId: buy.id,
            participants: {
              create: [
                { userId: user.id, role: "BUYER" },
                { userId: buy.content.userId, role: "VENDOR" },
              ],
            },
          },
        });
        participantIds = [user.id, buy.content.userId];
      }
    } catch (err: any) {
      console.error("Prisma error:", err);
      return NextResponse.json({ error: err.message }, { status: 500 });
    }

    if (!room) {
      return NextResponse.json(
        { error: "Chat room creation failed" },
        { status: 500 }
      );
    }

    // Send generic notification to all except creator
    const notifyIds = participantIds.filter((id) => id !== user.id);
    await Promise.all(
      notifyIds.map((recipientId) =>
        prismadb.notification.create({
          data: {
            recipientId,
            title: "Transaction Room Invitation",
            message: `You have been invited to a transaction room. Room ID: ${room.id}`,
            link: `/dashboard/chats/${room.id}`,
            type: "chat",
            isRead: false,
          },
        })
      )
    );

    return NextResponse.json({ roomId: room.id });
  } catch (err: any) {
    console.error("Unexpected error in create-chat-room:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
