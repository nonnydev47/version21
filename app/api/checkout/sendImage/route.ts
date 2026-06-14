import { NextRequest, NextResponse } from "next/server";
import { uploadFile } from "@/lib/uploadSupabase";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const prismaUser = await prismadb.user.findUnique({
      where: { id: user.id },
      select: {
        username: true,
      }
    });

    if (!prismaUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const senderId = formData.get("senderId") as string;
    const recipientId = formData.get("recipientId") as string;
    const transactionRoomId = formData.get("transactionRoomId") as string;

    if (!file || !senderId || !recipientId || !transactionRoomId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Upload to Supabase
    const imageUrl = await uploadFile(file, supabase);

    // Save message to database using transactionMessage model
    const message = await prismadb.transactionMessage.create({
      data: {
        content: imageUrl,
        senderId,
        recipientId,
        transactionChatRoomId: transactionRoomId,
      },
    });

    // Create notification
    await prismadb.notification.create({
      data: {
        recipientId,
        title: "You have received a new image in your transaction chat room.",
        message: `@${prismaUser.username} sent you an image.`,
        link: `/circles/checkout?room=${transactionRoomId}`,
        type: "NEW_MESSAGE",
      },
    });

    return NextResponse.json({ success: true, message }, { status: 200 });
  } catch (error) {
    console.error("Error sending image:", error);
    return NextResponse.json(
      { error: "Failed to send image" },
      { status: 500 }
    );
  }
}
