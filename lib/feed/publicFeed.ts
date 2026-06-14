// File: lib/feed/publicFeed.ts
import { unstable_cache } from 'next/cache';
import prismadb from '@/lib/prismadb';

export const getPublicFeed = unstable_cache(
  async (page: number = 1, take: number = 20) => {
    const skip = (page - 1) * take;

    return await prismadb.content.findMany({
      where: {
        flags: { none: {} },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        product: {
          select: {
            name: true,
            images: true,
            category: true,
            subCategory: true,
            SEO: true,
          },
        },
        likes: true,
        ratings: true,
        comments: {
          select: {
            id: true,
            message: true,
            user: {
              select: {
                id: true,
                clerkId: true,
              },
            },
          },
        },
        interactions: true,
        upsells: true,
        resells: true,
      },
      skip,
      take,
    });
  },
  ['public-feed'],
  { revalidate: 3600, tags: ['public-feed'] }
);
