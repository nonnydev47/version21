/* eslint-disable @typescript-eslint/no-explicit-any */
import prismadb from "@/lib/prismadb";
import { unstable_cache } from "next/cache";

export const getPrivateFeed = async (
  userId: string,
  cursor?: string,
  limit = 20,
  search = "",
  filter = "all"
) => {
  // CRITICAL: Include search and filter in the cache key
  const cacheKey = `private-feed:${userId}:${cursor || "start"}:${limit}:${search}:${filter}`;

  return unstable_cache(
    async () => {
      // 1. Get users the current user is following
      const following = await prismadb.connect.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });

      // 2. Get users whose content the current user has liked
      const likedContentUsers = await prismadb.like.findMany({
        where: { userId: userId },
        select: { content: { select: { userId: true } } },
        distinct: ['contentId'],
      });

      // 3. Get users whose content the current user has commented on
      const commentedContentUsers = await prismadb.comment.findMany({
        where: { userId: userId },
        select: { content: { select: { userId: true } } },
        distinct: ['contentId'],
      });

      // 4. Get users the current user has interacted with
      const interactedUsers = await prismadb.interaction.findMany({
        where: { userId: userId },
        select: { content: { select: { userId: true } } },
        distinct: ['contentId'],
      });

      const interactedUserIds = new Set<string>();
      following.forEach(f => interactedUserIds.add(f.followingId));
      likedContentUsers.forEach(l => l.content?.userId && interactedUserIds.add(l.content.userId));
      commentedContentUsers.forEach(c => c.content?.userId && interactedUserIds.add(c.content.userId));
      interactedUsers.forEach(i => i.content?.userId && interactedUserIds.add(i.content.userId));

      // Always include the current user's own posts
      interactedUserIds.add(userId);

      if (interactedUserIds.size === 0) {
        return { contents: [], nextCursor: null };
      }

      // BUILD AN ISOLATED AND CONDITIONS ARRAY
      const andConditions: any[] = [
        { userId: { in: Array.from(interactedUserIds) } },
        { published: true }
      ];

      // Dynamic text search filter
      if (search) {
        andConditions.push({
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        });
      }

      // Dynamic type filter tabs (e.g. 'commercial', 'social', 'polls')
      if (filter && filter !== "all") {
        andConditions.push({ type: filter });
      }

      // Handle standalone cursor logic
      if (cursor) {
        const cursorPost = await prismadb.content.findUnique({
          where: { id: cursor },
          select: { createdAt: true },
        });

        if (cursorPost) {
          andConditions.push({
            OR: [
              { createdAt: { lt: cursorPost.createdAt } },
              {
                AND: [
                  { createdAt: cursorPost.createdAt },
                  { id: { lt: cursor } }
                ]
              }
            ],
          });
        }
      }

      const contents = await prismadb.content.findMany({
        where: { AND: andConditions }, // Injected here safely
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit + 1,
        select: {
          id: true,
          slug: true,
          clerkId: true,
          userId: true,
          published: true,
          user: {
            select: {
              id: true,
              clerkId: true,
              email: true,
              username: true,
              profilePicture: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          _count: {
            select: {
              interactions: true,
              likes: true,
              comments: true,
              buys: true,
              pageViews: true,
            },
          },
          comments: {
            orderBy: { createdAt: "desc" },
            take: 3,
            select: {
              id: true,
              message: true,
              createdAt: true,
              user: {
                select: {
                  username: true,
                  profilePicture: true
                }
              },
            },
          },
          product: {
            select: {
              id: true,
              clerkId: true,
              userId: true,
              type: true,
              name: true,
              description: true,
              brand: true,
              model: true,
              condition: true,
              sizes: true,
              createdAt: true,
              quantity: true,
              updatedAt: true,
            },
          },
          type: true,
          title: true,
          description: true,
          commissionType: true,
          commissionAmount: true,
          price: true,
          salePrice: true,
          links: true,
          imageLinks: true,
          videoLink: true,
          channels: true,
          location: true,
          createdAt: true,
          updatedAt: true,
          upsells: { select: { id: true } },
          resells: { select: { id: true } },
          poll: {
            select: {
              id: true,
              contentId: true,
              question: true,
              options: true,
              votes: {
                select: {
                  id: true,
                  pollId: true,
                  userId: true,
                  optionIndex: true,
                }
              }
            }
          },
        },
      });

      const hasMore = contents.length > limit;
      const nextCursor = hasMore ? contents[limit].id : null;

      return {
        contents: contents.slice(0, limit),
        nextCursor,
      };
    },
    [cacheKey],
    {
      revalidate: 30,
      tags: ["private-feed", `user-feed-${userId}`],
    }
  )();
};