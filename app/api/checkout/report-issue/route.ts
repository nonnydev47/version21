import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { transactionChatRoomId, issueType, description } = await req.json();

    if (!transactionChatRoomId || !issueType || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify user is a participant in this transaction
    const transactionRoom = await prismadb.transactionChatRoom.findFirst({
      where: {
        id: transactionChatRoomId,
        participants: {
          some: {
            userId: user.id,
          },
        },
      },
    });

    if (!transactionRoom) {
      return NextResponse.json(
        { error: "Transaction room not found or unauthorized" },
        { status: 404 }
      );
    }

    // Create the issue
    const issue = await prismadb.transactionIssue.create({
      data: {
        transactionChatRoomId,
        userId: user.id,
        issueType,
        description,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, issue });
  } catch (err: any) {
    console.error("Error reporting issue:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
