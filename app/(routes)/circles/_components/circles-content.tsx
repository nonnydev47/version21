// app/(routes)/circles/_components/circles-content.tsx
"use client";

import React, { useEffect, useCallback, useRef, useMemo } from "react";
import useSWRInfinite from "swr/infinite";
import FeedCardSkeleton from "./feed-card-skeleton";
import { RootUser } from "@/lib/server/getUserCached";
import { FeedContent, useFeed } from "@/contexts/feed-context";
import { FeedCardWrapper } from "./feed-card-wrapper";
import { FormattedContent } from "@/types/mbSchema";
import { ContentStatsProvider } from "@/contexts/ContentStatsContext";

// ─── Types ───

interface FeedPage {
    contents: FormattedContent[];
    nextCursor: string | null;
}

interface CirclesContentProps {
    initialContents: FormattedContent[];
    initialNextCursor: string | null;
    currentUserId: string | null;
    searchQuery: string;
    activeFilter: "all" | "commercial" | "social" | 'polls';
    error?: string;
    rootUser: RootUser | null
}

// ─── Helpers — derive counts from your actual schema ─

export function getLikesCount(item: FeedContent, offset = 0): number {
    const base = item?.likes?.length ?? 0;
    return Math.max(0, base + offset);
}

export function getCommentsCount(item: FeedContent, offset = 0): number {
    const base = item?.comments?.length ?? 0;
    return Math.max(0, base + offset);
}

export function getIsLiked(item: FeedContent, currentUserId: string | null): boolean {
    if (!currentUserId || !item.likes) return false;
    return item.likes.some((l) => l.userId === currentUserId);
}

// ─── SWR fetcher 

const fetcher = async (url: string): Promise<FeedPage> => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch feed");
    return res.json();
};

function getKey(
    pageIndex: number,
    previousPageData: FeedPage | null,
    activeFilter: string
): string | null {
    if (pageIndex === 0) {
        return `/api/circles/merged-feed?limit=20&filter=${activeFilter}`;
    }
    if (!previousPageData?.nextCursor) return null;
    return `/api/circles/merged-feed?cursor=${previousPageData.nextCursor}&limit=20&filter=${activeFilter}`;
}

// ─── Component 

export default function CirclesContent({
    initialContents,
    initialNextCursor,
    currentUserId,
    searchQuery,
    activeFilter,
    error: serverError,
    rootUser
}: CirclesContentProps) {

    const {
        setPushNewContent,
        setRollbackOptimistic,
        setMarkOptimisticAsSent,
        setReplaceOptimisticIdAndMarkSent,
    } = useFeed();

    // ── Normalize content: ensure commissionType and commissionAmount are strings ─
    const normalizeAmount = (val: any): string => {
        if (!val && val !== 0) return '';
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        return '';
    };

    const normalizeContent = (item: FeedContent): FeedContent => {
        const normalized = {
            ...item,
            commissionType: item.commissionType ?? '',
            commissionAmount: normalizeAmount(item.commissionAmount),
        };
        return normalized as FeedContent;
    };

    const normalizedInitialContents = initialContents.map(normalizeContent);

    // ── SWR infinite 
    const {
        data: pages,
        error,
        size,
        setSize,
        mutate,
        isLoading,
        isValidating,
    } = useSWRInfinite<FeedPage>(
        (pageIndex, previousPageData) => getKey(pageIndex, previousPageData, activeFilter),
        fetcher,
        {
            fallbackData: [{ contents: normalizedInitialContents, nextCursor: initialNextCursor }],
            revalidateOnFocus: false,
            revalidateOnMount: false,
            revalidateFirstPage: false,
            dedupingInterval: 30_000,
        }
    );

    const allItems: FormattedContent[] =
        pages?.flatMap((p) => p.contents) ?? [];
    const hasMore = pages?.[pages.length - 1]?.nextCursor != null;
    const isLoadingMore = isValidating && size > (pages?.length ?? 0);

    // ── Register FeedContext setters
    useEffect(() => {
        setPushNewContent((item: FeedContent, replaceId?: string) => {
            const normalized = normalizeContent(item);
            mutate((currentPages) => {
                if (!currentPages) return currentPages;
                const firstPage = currentPages[0];
                const updatedContents = replaceId
                    ? firstPage.contents.map((c) => (c.id === replaceId ? normalized : c))
                    : [normalized, ...firstPage.contents];
                return [{ ...firstPage, contents: updatedContents }, ...currentPages.slice(1)];
            }, { revalidate: false });
        });

        setRollbackOptimistic((id: string) => {
            mutate((currentPages) => {
                if (!currentPages) return currentPages;
                return currentPages.map((page) => ({
                    ...page,
                    contents: page.contents.filter((c) => c.id !== id),
                }));
            }, { revalidate: false });
        });

        setMarkOptimisticAsSent((id: string) => {
            mutate((currentPages) => {
                if (!currentPages) return currentPages;
                return currentPages.map((page) => ({
                    ...page,
                    contents: page.contents.map((c) =>
                        c.id === id ? { ...c, _optimistic: false } : c
                    ),
                }));
            }, { revalidate: false });
        });

        setReplaceOptimisticIdAndMarkSent((tempId: string, realId: string, realContent?: FeedContent) => {
            const normalized = realContent ? normalizeContent(realContent) : undefined;
            mutate((currentPages) => {
                if (!currentPages) return currentPages;
                return currentPages.map((page) => ({
                    ...page,
                    contents: page.contents.map((c) => {
                        if (c.id !== tempId) return c;
                        return normalized
                            ? { ...normalized, _optimistic: false }
                            : { ...c, id: realId, _optimistic: false };
                    }),
                }));
            }, { revalidate: false });
        });
    }, [mutate, setPushNewContent, setRollbackOptimistic, setMarkOptimisticAsSent, setReplaceOptimisticIdAndMarkSent]);

    // ── Optimistic like toggle
    const handleOptimisticLike = useCallback((itemId: string, currentlyLiked: boolean) => {
        if (!currentUserId) return;

        mutate((currentPages) => {
            if (!currentPages) return currentPages;
            return currentPages.map((page) => ({
                ...page,
                contents: page.contents.map((c) => {
                    if (c.id !== itemId) return c;

                    const currentLikes = c.likes ?? [];
                    const updatedLikes = currentlyLiked
                        ? currentLikes.filter((l) => l.userId !== currentUserId)
                        : [...currentLikes, { id: `temp_${Date.now()}`, userId: currentUserId, contentId: itemId } as any];

                    return {
                        ...c,
                        likes: updatedLikes,
                    };
                }),
            }));
        }, { revalidate: false });

        fetch(`/api/circles/like`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contentId: itemId, liked: !currentlyLiked }),
        }).catch(() => {
            mutate((currentPages) => {
                if (!currentPages) return currentPages;
                return currentPages.map((page) => ({
                    ...page,
                    contents: page.contents.map((c) => {
                        if (c.id !== itemId) return c;
                        const currentLikes = c.likes ?? [];
                        const revertedLikes = currentlyLiked
                            ? [...currentLikes, { id: `temp_${Date.now()}`, userId: currentUserId, contentId: itemId } as any]
                            : currentLikes.filter((l) => l.userId !== currentUserId);
                        return {
                            ...c,
                            likes: revertedLikes,
                        };
                    }),
                }));
            }, { revalidate: false });
        });
    }, [mutate, currentUserId]);

    // ── Optimistic comment count increment 
    const handleOptimisticComment = useCallback((itemId: string) => {
        mutate((currentPages) => {
            if (!currentPages) return currentPages;
            return currentPages.map((page) => ({
                ...page,
                contents: page.contents.map((c) => {
                    if (c.id !== itemId) return c;
                    return c;
                }),
            }));
        }, { revalidate: false });
    }, [mutate]);

    // ── Infinite scroll sentinel
    const sentinelRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!sentinelRef.current) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isValidating) {
                    setSize((s) => s + 1);
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [hasMore, isValidating, setSize]);

    // ── Client-side search filter 
    const filtered = allItems.filter((item) => {
        const type = item.type?.toLowerCase();

        const matchesFilter =
            activeFilter === "all"
                ? true
                : activeFilter === "commercial"
                    ? type === "commercial"
                    : activeFilter === "social"
                        ? type === "social"
                        : type === "poll";

        const matchesSearch =
            !searchQuery.trim() ||
            item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    // ── Extract Content IDs for the Batch Stats Provider
    const contentIds = useMemo(() => {
        return filtered.map((item) => item.id);
    }, [filtered]);

    // ── Error state
    if (serverError || error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 px-4 text-center">
                <p className="text-sm font-medium text-red-500">
                    {serverError || "Failed to load feed. Please try again."}
                </p>
                <button
                    onClick={() => mutate()}
                    className="mt-3 text-sm text-green-600 hover:underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (isLoading && allItems.length === 0) {
        return (
            <div className="px-4 py-6 space-y-4 max-w-2xl mx-auto">
                {Array.from({ length: 6 }).map((_, i) => (
                    <FeedCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (!isLoading && filtered.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 px-4 text-center">
                <p className="text-sm text-gray-500">
                    {searchQuery
                        ? `No results for "${searchQuery}"`
                        : "No posts right now. Check back later."}
                </p>
            </div>
        );
    }

    return (
        <ContentStatsProvider contentIds={contentIds}>
            <div className="w-full">
                <div className="mx-auto w-full max-w-6xl px-2 sm:px-4 lg:px-6">
                    <div className="space-y-6">
                        {filtered.map((item) => (
                            <FeedCardWrapper
                                key={item.id}
                                item={item}
                                currentUserId={currentUserId}
                                userDetails={rootUser}
                                onLike={handleOptimisticLike}
                                onComment={handleOptimisticComment}
                            />
                        ))}
                    </div>

                    {isLoadingMore && (
                        <div className="space-y-4">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <FeedCardSkeleton key={`more-${i}`} />
                            ))}
                        </div>
                    )}

                    <div ref={sentinelRef} className="h-4" aria-hidden />

                    {!hasMore && filtered.length > 0 && (
                        <p className="text-center text-xs text-gray-400 py-4">
                            You've reached the end
                        </p>
                    )}
                </div>
            </div>
        </ContentStatsProvider>
    );
}