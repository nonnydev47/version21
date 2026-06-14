import useSWRInfinite from "swr/infinite";

export interface Notification {
    id: string;
    title: string;
    message: string;
    link: string | null;
    type: string;
    isRead: boolean;
    createdAt: Date | string;
    vendorUsername: string | null;
    resellerUsername: string | null;
    senderUsername: string | null;
    resellPrice: number | null;
    upsellPrice: number | null;
    imageLink: string | null;
    buyPrice: number | null;
    contentName: string | null;
    affilliateUsername: string | null;
    affiliateParentUsername: string | null;
    affiliateShare: number | null;
    affiliateChildShare: number | null;
    affiliateParentShare: number | null;
}

const fetcher = (url: string) => fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
});

const PAGE_SIZE = 50;

// key generator for useSWRInfinite
const getKey = (pageIndex: number, previousPageData: any) => {
    // If previous page has no notifications, we reached the end
    if (previousPageData && !previousPageData.notifications?.length) return null;
    // pageIndex is zero-based; API expects 1-based page
    return `/api/notifications?page=${pageIndex + 1}&pageSize=${PAGE_SIZE}`;
};

export function useNotifications() {
    const {
        data,
        error,
        size,
        setSize,
        mutate,
        isValidating,
    } = useSWRInfinite(getKey, fetcher, {
        revalidateFirstPage: true,
    });

    // Flatten pages -> notifications[]
    const notifications = data ? data.flatMap((page) => page.notifications || []) : [];

    const isLoading = !data && !error;
    const isLoadingMore = isLoading || (size > 0 && data && typeof data[size - 1] === "undefined");
    const isReachingEnd = data ? !data[data.length - 1]?.hasMore : false;

    // helper to load next page
    const loadMore = async () => {
        if (isReachingEnd) return;
        await setSize(size + 1);
    };

    // mutateNotifications to revalidate all pages
    const mutateNotifications = async () => {
        await mutate();
    };

    return {
        notifications,
        isLoading,
        isLoadingMore,
        isReachingEnd,
        loadMore,
        mutateNotifications,
        isValidating,
        error,
    };
}