"use server";

import prismadb from "@/lib/prismadb";
import { Comment } from "@/lib/generated/prisma";

interface PageProps {
  userId: string;
  contentId: string;
  message: string;
  parentId?: string; // for replies
}

export const createComment = async (
  data: PageProps
): Promise<Comment | null> => {
  const CommentDb = await prismadb.comment.create({
    data: {
      userId: data.userId,
      contentId: data.contentId,
      message: data.message,
      parentId: data.parentId || null, // null for root comments, set for replies
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profilePicture: true,
          email: true,
          clerkId: true,
        },
      },
    },
  });

  return CommentDb;
};
