'use client';

import { useUser } from '@/hooks/use-auth';
import { useEffect, useRef } from 'react';

export default function ReferralLinker() {
    const { isSignedIn, user, isLoaded } = useUser();
    const hasRun = useRef(false);

    useEffect(() => {
        if (isLoaded && isSignedIn && user && !hasRun.current) {
            const sessionId = localStorage.getItem('referralSessionId');

            if (sessionId) {
                hasRun.current = true;

                fetch('/api/link-referral', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId }),
                })
                    .then(res => {
                        if (res.ok) {
                            localStorage.removeItem('referralSessionId');
                        }
                    })
                    .catch(console.error);
            }
        }
    }, [isSignedIn, user, isLoaded]);

    return null;
}