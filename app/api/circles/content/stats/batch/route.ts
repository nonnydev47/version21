// app/api/circles/content/stats/batch/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prismadb from '@/lib/prismadb';

export async function POST(req: NextRequest) {
    try {
        const { contentIds } = await req.json();

        if (!contentIds || !Array.isArray(contentIds)) {
            return NextResponse.json({ error: 'Invalid contentIds' }, { status: 400 });
        }

        // Fetch stats for all content IDs in ONE query
        const statsData = await prismadb.interaction.groupBy({
            by: ['contentId', 'type'],
            where: {
                contentId: { in: contentIds },
            },
            _count: {
                id: true,
            },
        });

        // Transform into a map:  { contentId: { views: X, clicks: Y } }
        const statsMap: Record<string, { views: number; clicks: number; uniqueViewers: number }> = {};

        contentIds.forEach(id => {
            statsMap[id] = { views: 0, clicks: 0, uniqueViewers: 0 };
        });

        statsData.forEach(stat => {
            if (!stat.contentId) return; // skip nulls

            const id = String(stat.contentId); // force to string

            if (!statsMap[id]) {
                statsMap[id] = { views: 0, clicks: 0, uniqueViewers: 0 };
            }

            if (stat.type === 'view') {
                statsMap[id].views = stat._count.id;
            } else if (stat.type === 'click') {
                statsMap[id].clicks = stat._count.id;
            }
        });

        // Get unique viewers count
        const uniqueViewers = await prismadb.interaction.groupBy({
            by: ['contentId', 'userId'],
            where: {
                contentId: { in: contentIds },
                type: 'view',
                userId: { not: null },
            },
            _count: {
                userId: true,
            },
        });

        uniqueViewers.forEach(stat => {
            if (!stat.contentId) return;

            const id = String(stat.contentId);
            if (statsMap[id]) {
                statsMap[id].uniqueViewers++;
            }
        });


        return NextResponse.json(statsMap);
    } catch (error) {
        console.error('[STATS_BATCH_ERROR]', error);
        return NextResponse.json({ error: 'Internal error' }, { status: 500 });
    }
}