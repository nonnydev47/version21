import { NextResponse } from 'next/server';
import prismadb from '@/lib/prismadb';
import { createClient } from '@/utils/supabase/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const { role, socialLinks, socialImages, cacNumber, cacImages } = body;

    if (!role || !socialLinks || !socialImages) {
      return NextResponse.json(
        { error: 'Missing required fields.' },
        { status: 400 }
      );
    }

    // 1. Check user exists
    const userDetails = await prismadb.user.findUnique({
      where: { id: user.id },
      select: { id: true },
    });

    if (!userDetails) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // 2. Prevent duplicate application
    const existing = await prismadb.affiliateApplication.findFirst({
      where: { userId: user.id },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'You already submitted an application.' },
        { status: 400 }
      );
    }

    // 3. Save to DB
    const application = await prismadb.affiliateApplication.create({
      data: {
        userId: user.id,
        role,
        socialLinks,
        socialImages,
        cacNumber: cacNumber ?? '',
        cacImages: cacImages ?? [],
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully.',
      application,
    });
  } catch (err: any) {
    console.error('Affiliate apply error:', err);
    return NextResponse.json(
      { error: err.message || 'Something went wrong.' },
      { status: 500 }
    );
  }
}