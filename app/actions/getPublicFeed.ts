/* eslint-disable @typescript-eslint/no-explicit-any */
import prismadb from "@/lib/prismadb";

export const getPublicFeed = async (
  cursor?: string,
  limit = 20,
  search = "",
  filter = "all"
) => {
  const andConditions: any[] = [{ published: true }];

  // Dynamic text search filter
  if (search) {
    andConditions.push({
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    });
  }

  // Dynamic type filter tabs
  if (filter && filter !== "all") {
    andConditions.push({ type: filter });
  }

  // Standalone Cursor handle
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
    where: { AND: andConditions },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    select: {
      id: true,
      clerkId: true,
      published: true,
      slug: true,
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
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: {
          id: true,
          message: true,
          createdAt: true,
          user: {
            select: {
              username: true,
              profilePicture: true,
            },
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
          quantity: true,
          sizes: true,
          createdAt: true,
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
};