/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useRealtimeProfileStats.ts
import { useEffect, useState } from "react";
import { useSupabaseClient } from "@/lib/supabaseClient";

interface RealtimeStats {
    followerCount: number;
    connectCount: number;
}

export const useRealtimeProfileStats = (pageOwnerId: string) => {
    const supabase = useSupabaseClient();
    const [stats, setStats] = useState<RealtimeStats>({
        followerCount: 0,
        connectCount: 0,
    });

    useEffect(() => {
        if (!supabase || !pageOwnerId) return;

        // Fetch initial stats
        const fetchInitialStats = async () => {
            try {
                const res = await fetch(`/api/profile/followers-count?userId=${pageOwnerId}`);
                const data = await res.json();
                setStats({
                    followerCount: data.followers || 0,
                    connectCount: data.connects || 0,
                });
            } catch (err) {
                console.error("Failed to fetch initial stats", err);
            }
        };

        fetchInitialStats();

        // Subscribe to follower changes
        const followerSub = supabase
            .channel(`followers:${pageOwnerId}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "connect",
                    filter: `following_id=eq.${pageOwnerId}`,
                },
                (payload: any) => {
                    setStats((prev) => ({
                        ...prev,
                        followerCount:
                            payload.eventType === "INSERT"
                                ? prev.followerCount + 1
                                : payload.eventType === "DELETE"
                                    ? prev.followerCount - 1
                                    : prev.followerCount,
                    }));
                }
            )
            .subscribe();

        // Subscribe to connect changes
        const connectSub = supabase
            .channel(`connects:${pageOwnerId}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "connect",
                    filter: `follower_id=eq.${pageOwnerId}`,
                },
                (payload: any) => {
                    setStats((prev) => ({
                        ...prev,
                        connectCount:
                            payload.eventType === "INSERT"
                                ? prev.connectCount + 1
                                : payload.eventType === "DELETE"
                                    ? prev.connectCount - 1
                                    : prev.connectCount,
                    }));
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(followerSub);
            supabase.removeChannel(connectSub);
        };
    }, [supabase, pageOwnerId]);

    return stats;
};
