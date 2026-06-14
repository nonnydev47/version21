import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import prismadb from '@/lib/prismadb';

export async function POST(request: Request) {
    const { sid } = await request.json();
    if (!sid) return NextResponse.json({ error: 'No sid' }, { status: 400 });

    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await prismadb.user.update({
        where: { id: user.id },
        data: { webpushrSid: sid },
    });

    return NextResponse.json({ ok: true });
}