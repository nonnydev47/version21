'use client';

import dynamic from 'next/dynamic';

const ReferralCapture = dynamic(() => import('../referral-capture'), { ssr: false });
const ReferralLinker = dynamic(() => import('../referral-linker'), { ssr: false });

export default function ClientOnlyProviders({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ReferralLinker />
            <ReferralCapture />
            {children}
        </>
    );
}
