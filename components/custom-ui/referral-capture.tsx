'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export default function ReferralCapture() {
    const params = useSearchParams();

    useEffect(() => {
        const refCode = params.get('refCode');
        if (refCode) localStorage.setItem('referralSessionId', refCode);
    }, [params]);

    return null;
}
