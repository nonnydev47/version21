// contexts/ContentStatsContext.tsx
'use client';

import { createContext, useContext, ReactNode } from 'react';
import useSWR from 'swr';

interface ContentStats {
    views: number;
    clicks: number;
    uniqueViewers: number;
}

interface ContentStatsContextType {
    statsMap: Record<string, ContentStats>;
    isLoading: boolean;
    error: any;
    mutate: () => void;
}

const ContentStatsContext = createContext<ContentStatsContextType>({
    statsMap: {},
    isLoading: false,
    error: null,
    mutate: () => { },
});

export const useContentStatsContext = () => useContext(ContentStatsContext);

interface Props {
    children: ReactNode;
    contentIds: string[];
}

export const ContentStatsProvider = ({ children, contentIds }: Props) => {
    const { data, error, isLoading, mutate } = useSWR(
        contentIds.length > 0 ? ['content-stats-batch', contentIds.sort().join(',')] : null,
        async () => {
            const res = await fetch('/api/circles/content/stats/batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contentIds }),
            });
            if (!res.ok) throw new Error('Failed to fetch batch stats');
            return res.json();
        },
        {
            refreshInterval: 30000,
            revalidateOnFocus: false,
            dedupingInterval: 30000,
        }
    );

    return (
        <ContentStatsContext.Provider
            value={{
                statsMap: data || {},
                isLoading,
                error,
                mutate,
            }}
        >
            {children}
        </ContentStatsContext.Provider>
    );
};