import prismadb from "@/lib/prismadb";
import { FormattedComment } from "@/types/mbSchema";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const contentId = searchParams.get("contentId");

    if (!contentId) {
      return NextResponse.json({ error: "Missing contentId" }, { status: 400 });
    }

    const comments =
      (await prismadb.comment.findMany({
        where: { contentId },
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { username: true, profilePicture: true } },
        },
      })) ?? [];

    // Format response for frontend
    const formattedComments: FormattedComment[] = comments.map((c) => ({
      id: c.id,
      body: c.message,
      createdAt: c.createdAt.toISOString(),
      user: c.user
        ? {
            username: c.user.username,
            profilePicture: c.user.profilePicture,
          }
        : null,
    }));

    return NextResponse.json({ comments: formattedComments });
  } catch (error) {
    console.error("GET comments error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { contentId, userId, body: text } = body;

    if (!contentId || !userId || !text) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newComment = await prismadb.comment.create({
      data: {
        contentId,
        userId,
        message: text,
      },
      include: {
        user: {
          select: { username: true, profilePicture: true },
        },
      },
    });

    // Notify content owner if not self
    const content = await prismadb.content.findUnique({
      where: { id: contentId },
      select: { userId: true, title: true },
    });
    if (content?.userId && content.userId !== userId) {
      await prismadb.notification.create({
        data: {
          recipientId: content.userId,
          title: "New Comment",
          message: `Your content '${
            content.title || ""
          }' received a new comment!`,
          link: `/content/${contentId}`,
          type: "transaction_message",
          isRead: false,
        },
      });
    }

    // Return formatted comment
    return NextResponse.json(
      {
        comment: {
          id: newComment.id,
          body: newComment.message,
          createdAt: newComment.createdAt.toISOString(),
          user: newComment.user ?? null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST comment error:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}
