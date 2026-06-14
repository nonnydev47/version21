'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

// Global config
NProgress.configure({
    showSpinner: false,
    minimum: 0.1,
    trickleSpeed: 200,
    speed: 400,
});

export function NProgressProvider() {
    const pathname = usePathname();
    const prevPath = useRef(pathname);

    useEffect(() => {
        if (prevPath.current !== pathname) {
            NProgress.start();
            prevPath.current = pathname;
        }

        // Simulate stop after hydration
        const handle = setTimeout(() => {
            NProgress.done();
        }, 300); // Use a tight timeout — this simulates hydration sync

        return () => clearTimeout(handle);
    }, [pathname]);

    return null;
}
