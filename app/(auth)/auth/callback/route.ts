/**
 * (auth)/auth/callback/route.ts
 */

import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { notifyNewUser } from '@/lib/notifications';
import prismadb from '@/lib/prismadb';

const PRODUCTION_BASE = 'https://admin.marketblack.ng';

function getBase(origin: string): string {
    if (process.env.NODE_ENV === 'production') return PRODUCTION_BASE;
    return origin.replace(/\/$/, '');
}

/**
 * Shared profile upsert logic — used by both the callback route (OAuth + email link)
 * and the POST route (password signup when email confirmation is disabled).
 */
export async function upsertUserProfile(user: {
    id: string;
    email: string;
    user_metadata?: Record<string, unknown>;
}): Promise<'returning' | 'migrated' | 'created' | 'error'> {
    try {
        // ── Check 1: returning Supabase user ──────────────────────────────────
        const existingById = await prismadb.user.findUnique({
            where: { id: user.id },
            select: { id: true },
        });

        if (existingById) {
            console.log(`[Profile] Returning user: ${user.email}`);
            return 'returning';
        }

        // ── Check 2: Clerk migrated user ──────────────────────────────────────
        const existingByEmail = await prismadb.user.findUnique({
            where: { email: user.email },
            select: { id: true, clerkId: true },
        });

        if (existingByEmail) {
            console.log(`[Profile] Clerk migration: ${user.email} (${existingByEmail.id} → ${user.id})`);

            const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) ?? null;

            await prismadb.$executeRaw`
                UPDATE "User"
                SET 
                    id = ${user.id}::uuid,
                    "clerkId" = ${'supabase_' + user.id},
                    "updatedAt" = NOW()
                WHERE email = ${user.email}
            `;

            if (avatarUrl) {
                await prismadb.$executeRaw`
                    UPDATE "User"
                    SET "profilePicture" = ${avatarUrl}
                    WHERE id = ${user.id}::uuid
                    AND "profilePicture" IS NULL
                `;
            }

            console.log(`[Profile] Clerk user linked: ${user.email} → ${user.id}`);
            return 'migrated';
        }

        // ── Check 3: brand new user ───────────────────────────────────────────
        const rawName =
            (user.user_metadata?.full_name as string | undefined) ??
            (user.user_metadata?.name as string | undefined);

        const firstName = rawName?.split(' ')[0] ?? null;

        console.log(`[Profile] Creating new profile: ${user.email}`);

        await prismadb.user.create({
            data: {
                id: user.id,
                clerkId: `supabase_${user.id}`,
                email: user.email,
                name: firstName,
                username: null,
                profilePicture: (user.user_metadata?.avatar_url as string | undefined) ?? null,
                createdAt: new Date(),
            },
        });

        console.log(`[Profile] New profile created: ${user.email}`);

        // Fire welcome notifications — targeted to this user only, not broadcast
        void notifyNewUser({
            userId: user.id,
            email: user.email,
            name: firstName ?? undefined,
        });

        return 'created';

    } catch (err: any) {
        console.error('[Profile] Error:', {
            message: err?.message,
            code: err?.code,
            meta: err?.meta,
        });
        return 'error';
    }
}

// ── GET: handles OAuth + email confirmation link ──────────────────────────────
export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);

    console.log('[Auth Callback] Full URL:', request.url);

    const code = searchParams.get('code');

    console.log('[Auth Callback] Code:', code);

    const next = searchParams.get('next') ?? '/dashboard';
    const base = getBase(origin);

    console.log(`[Auth Callback] origin=${origin} base=${base} next=${next}`);

    if (!code) {
        console.error('[Auth Callback] No code param');
        return NextResponse.redirect(`${base}/auth/code-error`);
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
        console.error('[Auth Callback] Code exchange failed:', error?.message);
        return NextResponse.redirect(`${base}/auth/code-error`);
    }

    const dataForUser = {
        id: data.user.id,
        email: data.user.email ?? '',
        user_metadata: data.user.user_metadata,
    };

    await upsertUserProfile(dataForUser);

    const redirectUrl = new URL(next, base);
    return NextResponse.redirect(redirectUrl.toString());
}

// ── POST: called directly from auth card on password signup (no email confirm) ─
export async function POST(request: Request) {
    const { origin } = new URL(request.url);
    const base = getBase(origin);

    try {
        const supabase = await createClient();
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            console.error('[Auth Callback POST] No authenticated user:', error?.message);
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const dataForUser = {
            id: user.id,
            email: user.email ?? '',
            user_metadata: user.user_metadata,
        };

        const result = await upsertUserProfile(dataForUser);
        return NextResponse.json({ result });

    } catch (err: any) {
        console.error('[Auth Callback POST] Error:', err?.message);
        return NextResponse.json({ error: err?.message }, { status: 500 });
    }
}