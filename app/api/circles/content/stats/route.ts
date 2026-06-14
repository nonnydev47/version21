// 2. CACHED CONTENT STATS API
// ============================================
// app/api/content/stats/route.ts

import { NextResponse } from 'next/server';
import prismadb from '@/lib/prismadb';
import { unstable_cache } from 'next/cache';

export const dynamic = 'force-dynamic';

async function getContentStats(contentId: string) {
  return unstable_cache(
    async () => {
      console.log('📊 [STATS] Fetching from DB for:', contentId);

      const stats = await prismadb.interaction.groupBy({
        by: ['type'],
        where: {
          contentId,
        },
        _count: {
          id: true,
        },
      });

      const viewCount = stats.find((s) => s.type === 'view')?._count.id ?? 0;
      const clickCount = stats.find((s) => s.type === 'click')?._count.id ?? 0;

      // Get unique viewers
      const uniqueViewers = await prismadb.interaction.findMany({
        where: {
          contentId,
          type: 'view',
          clerkId: { not: 'anonymous' },
        },
        distinct: ['clerkId'],
        select: { clerkId: true },
      });

      return {
        views: viewCount,
        clicks: clickCount,
        uniqueViewers: uniqueViewers.length,
      };
    },
    [`content-stats-${contentId}`],
    {
      revalidate: 30, // Cache for 30 seconds
      tags: [`content-stats-${contentId}`],
    }
  )();
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const contentId = searchParams.get('contentId');

    if (!contentId) {
      return NextResponse.json(
        { error: 'Content ID is required' },
        { status: 400 }
      );
    }

    const stats = await getContentStats(contentId);

    return NextResponse.json(stats);
  } catch (error) {
    console.error('💥 [STATS] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
