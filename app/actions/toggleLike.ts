'use server';

import { Like } from '@/lib/generated/prisma';
import prismadb from '@/lib/prismadb';

interface ToggleLikeInput {
  clerkId: string;
  contentId: string;
  type: string;
  userId: string;
}

export const toggleLike = async (
  data: ToggleLikeInput
): Promise<{ like: Like | null; action: 'liked' | 'unliked' }> => {
  const existingLike = await prismadb.like.findFirst({
    where: {
      contentId: data.contentId,
      userId: data.userId,
    },
  });

  if (existingLike) {
    await prismadb.like.delete({
      where: { id: existingLike.id },
    });

    await prismadb.interaction.deleteMany({
      where: {
        contentId: data.contentId,
        userId: data.userId,
        type: 'Likes',
      },
    });
    return { like: null, action: 'unliked' };
  }

  // Otherwise create new like
  const like = await prismadb.like.create({
    data: {
      clerkId: data.clerkId,
      contentId: data.contentId,
      userId: data.userId,
      type: data.type,
    },
  });

  await prismadb.interaction.create({
    data: {
      clerkId: data.clerkId,
      contentId: data.contentId,
      userId: data.userId,
      type: 'Likes',
      message: data.type.toLowerCase(),
    },
  });

  return { like, action: 'liked' };
};
