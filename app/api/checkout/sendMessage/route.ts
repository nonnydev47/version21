import prismadb from '@/lib/prismadb';
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prismaUser = await prismadb.user.findUnique({
    where: { id: user.id },
  });

  if (!prismaUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const body = await req.json();

  const message = await prismadb.transactionMessage.create({
    data: {
      content: body.content,
      senderId: body.senderId,
      recipientId: body.recipientId,
      transactionChatRoomId: body.transactionRoomId,
    },
  });

  if (!message)
    return NextResponse.json(
      {
        error: 'Message not created!. Please check your network and try again.',
      },
      { status: 404 }
    );

  await Promise.all([
    prismadb.notification.create({
      data: {
        recipientId: body.recipientId,
        title:
          'You have received a new trade message in your transaction chat room.',
        message: `You have a new message from @${prismaUser.username}.`,
        link: `/circles/checkout?room=${body.transactionRoomId}`,
        type: 'NEW_MESSAGE',
      },
    }),
  ]);

  return NextResponse.json({ newMessage: message }, { status: 200 });
}
