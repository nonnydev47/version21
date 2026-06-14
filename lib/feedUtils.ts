// lib/feedUtils.ts
import prisma from './prismadb';
import { revalidateTag } from 'next/cache';

/**
 * getInterestedUserIdsBatched
 * returns an array of userIds who have interactions/likes/ratings for contents in any of targetCategories.
 * We implement a single aggregated DB query to find users whose past interactions/likes point to those categories.
 */
export async function getInterestedUserIdsBatched(
  targetCategories: string[],
  opts?: { limit?: number }
) {
  // find content ids in those categories, then users who liked/interacted with them
  const contents = await prisma.content.findMany({
    where: { product: { category: { in: targetCategories } } },
    select: { id: true },
    take: opts?.limit ?? 10000,
  });
  const contentIds = contents.map((c) => c.id);
  if (contentIds.length === 0) return [];

  // find distinct userIds from likes, ratings, interactions that referenced those contents
  const likes = await prisma.like.findMany({
    where: { contentId: { in: contentIds } },
    select: { userId: true },
    distinct: ['userId'],
  });
  const ratings = await prisma.rating.findMany({
    where: { contentId: { in: contentIds } },
    select: { userId: true },
    distinct: ['userId'],
  });
  const interactions = await prisma.interaction.findMany({
    where: { contentId: { in: contentIds } },
    select: { userId: true },
    distinct: ['userId'],
  });

  const userIdSet = new Set<string>();
  likes.forEach((l) => l.userId && userIdSet.add(l.userId));
  ratings.forEach((r) => r.userId && userIdSet.add(r.userId));
  interactions.forEach((i) => i.userId && userIdSet.add(i.userId));

  return Array.from(userIdSet).filter(Boolean);
}

/**
 * Batch revalidate a list of user tags, in small parallel chunks to avoid overwhelming Next's revalidate system.
 */
export async function batchRevalidateUserTags(
  userIds: string[],
  chunkSize = 50
) {
  for (let i = 0; i < userIds.length; i += chunkSize) {
    const chunk = userIds.slice(i, i + chunkSize);
    await Promise.all(chunk.map((id) => revalidateTag(`feed:user:${id}`)));
    // slight sleep to avoid bursts (optional)
    await new Promise((res) => setTimeout(res, 200));
  }
}

/**
 * scheduleBackgroundRevalidation
 * Place holder: in production, push userIds to a message queue (Redis/BullMQ, RabbitMQ, Kafka)
 * and workers will call revalidateTag in a controlled way.
 */
export async function scheduleBackgroundRevalidation(userIds: string[]) {
  // Basic fallback: if you don't have a queue, do chunked revalidation in a background process
  // BUT: serverless environments cannot run forever. Use a worker/cron on a VPS or message queue.
  // Example placeholder: write userIds to a "revalidation_jobs" table for a worker to pick up.
  //   await prisma.revalidationJob.create({
  //     data: {
  //       payload: JSON.stringify(userIds),
  //       status: 'pending',
  //       createdAt: new Date(),
  //       updatedAt: new Date(),
  //     },
  //   });
}
