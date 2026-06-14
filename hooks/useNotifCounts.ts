import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useUserCounts() {
    const { data, isLoading } = useSWR(
        "/api/users/me/notif-count",
        fetcher,
        {
            refreshInterval: 30_000,
            dedupingInterval: 10_000,
        }
    );

    return {
        notificationCount: data?.unreadNotifications ?? 0,
        messageCount: data?.unreadMessages ?? 0,
        isLoading,
    };
}
