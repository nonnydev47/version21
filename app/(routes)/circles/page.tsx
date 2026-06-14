// app/(routes)/circles/page.tsx
import React from 'react';
import { getMergedFeed } from '@/app/api/circles/merged-feed/route';
import { getUserCached } from '@/lib/server/getUserCached';
import { createClient } from '@/utils/supabase/server';
import CirclesShell from './_components/circles-shell';

const CirclesPage = async () => {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    let rootUser = null;
    if (user) {
        rootUser = await getUserCached(user.id);
    }

    try {
        const { contents, nextCursor } = await getMergedFeed(user?.id, undefined, 20);

        return (
            <CirclesShell
                initialContents={contents ?? []}
                initialNextCursor={nextCursor ?? null}
                currentUserId={user?.id ?? null}
                rootUser={rootUser}
            />
        );
    } catch (error) {
        console.error('Error loading feed:', error);
        return (
            <CirclesShell
                initialContents={[]}
                initialNextCursor={null}
                currentUserId={user?.id ?? null}
                rootUser={rootUser}
                error="Failed to load feed. Please check your network and try again later."
            />
        );
    }
};

export default CirclesPage;