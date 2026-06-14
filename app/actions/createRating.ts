'use server';

import { Rating } from '@/lib/generated/prisma';
import prismadb from '@/lib/prismadb';

interface PageProps {
  clerkId: string;
  userId?: string;
  contentId: string;
  rating: number;
}

export const createRating = async (
  data: PageProps
): Promise<Rating | null | string> => {
  const existingRating = await prismadb.rating.findFirst({
    where: {
      contentId: data.contentId,
      userId: data.userId,
    },
  });

  if (existingRating) {
    await prismadb.rating.delete({
      where: { id: existingRating.id },
    });

    await prismadb.interaction.deleteMany({
      where: {
        contentId: data.contentId,
        userId: data.userId,
        type: 'Rating',
      },
    });
    return 'Deleted';
  }
  const rating = await prismadb.rating.create({
    data: {
      clerkId: data.clerkId,
      contentId: data.contentId,
      userId: data.userId,
      rating: data.rating,
    },
  });

  await prismadb.interaction.create({
    data: {
      clerkId: data.clerkId,
      contentId: data.contentId,
      userId: data.userId,
      type: 'Likes',
      message: String(data.rating),
    },
  });

  return rating;
};
