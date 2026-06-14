// app/(routes)/circles/layout.tsx
import React from 'react';
import { getUserCached, RootUser } from '@/lib/server/getUserCached';
import { createClient } from '@/utils/supabase/server';
import CirclesInnerLayoutWrapper from './_components/inner-layout-wrapper';
import CirclesMobileNav from './_components/circles-mobile-nav';

interface CirclesLayoutProps {
    children: React.ReactNode;
    modal?: React.ReactNode;
}

export default async function CirclesLayout({ children, modal }: CirclesLayoutProps) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser()

    let userDetails: RootUser | null = null;
    if (user) {
        try {
            userDetails = await getUserCached(user.id);
        } catch (err) {
            console.error('Error fetching userDetails server-side:', err);
        }
    }

    return (
        <CirclesInnerLayoutWrapper userDetails={userDetails}>
            <div className="pt-18">
                {children}
                <CirclesMobileNav userDetails={userDetails} />
                {modal}
            </div>
        </CirclesInnerLayoutWrapper>
    );
}