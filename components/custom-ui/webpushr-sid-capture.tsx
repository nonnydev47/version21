// components/custom-ui/webpushr-sid-capture.tsx
'use client';

import { useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function WebpushrSidCapture() {
    useEffect(() => {
        const captureSid = async () => {
            if (typeof window === 'undefined' || !window.webpushr) return;

            window.webpushr('fetch_id', async (sid: string) => {
                if (!sid) return;

                // Check if we already stored it
                const stored = localStorage.getItem('wpsh_sid');
                if (stored === sid) return; // already saved

                try {
                    const res = await fetch('/api/user/webpushr-sid', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ sid }),
                    });
                    if (res.ok) {
                        localStorage.setItem('wpsh_sid', sid);
                        console.log('[Webpushr] SID saved:', sid);
                    }
                } catch (err) {
                    console.error('[Webpushr] SID save failed:', err);
                }
            });
        };

        // Wait for SDK to be ready
        const timer = setTimeout(captureSid, 2000);
        return () => clearTimeout(timer);
    }, []);

    return null;
}