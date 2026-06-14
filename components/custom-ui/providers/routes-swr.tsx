
'use client';

import { SWRConfig } from "swr";


type SWRFallback = Record<string, unknown>;

export const SWRProviderWrapper = ({
    children,
    fallback,
}: {
    children: React.ReactNode;
    fallback?: SWRFallback;
}) => {
    const fetcher = (url: string) =>
        fetch(url, { credentials: "include" }).then(res =>
            res.ok ? res.json() : null
        );

    return (
        <SWRConfig
            value={{
                fetcher,
                fallback,
                revalidateOnFocus: false,
                refreshInterval: 0,
                revalidateOnReconnect: true,

                dedupingInterval: 5000,
                revalidateIfStale: true,

                shouldRetryOnError: true,
                errorRetryCount: 3,
                errorRetryInterval: 5000,

                // Keep data stable during revalidation
                keepPreviousData: true,
            }}
        >
            {children}
        </SWRConfig>
    );
};
