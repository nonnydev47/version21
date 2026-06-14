// /api/affiliate/program/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prismadb from '@/lib/prismadb';
import { createClient } from '@/utils/supabase/server';

export const getAffiliateUserCached = (id: string) =>
  unstable_cache(
    async () => {
      const result = await prismadb.user.findUnique({
        where: { id },
        select: {
          isAffiliateParent: true,
        },
      });
      return result;
    },
    [`userAffiliateDetails-${id}`],
    {
      tags: [`userAffiliateDetails-${id}`],
      revalidate: 60,
    }
  )();

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return new NextResponse('Unauthorized', { status: 401 });

    const userDetails = await getAffiliateUserCached(user?.id);

    if (!userDetails) return new NextResponse('User not found', { status: 404 });

    return NextResponse.json({
      isAffiliateParent: userDetails?.isAffiliateParent,
    });
  } catch (error: any) {
    console.error('❌ API ERROR:', error);
    return new NextResponse(`Error: ${error.message}`, { status: 500 });
  }
}
