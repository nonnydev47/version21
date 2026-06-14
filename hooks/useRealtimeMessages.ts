/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

interface UseMessageRealtimeProps {
    currentUserId: string;
    isEnabled: boolean;
    supabase: any;
}

export const useMessageRealtime = ({
    currentUserId,
    isEnabled,
    supabase,
}: UseMessageRealtimeProps) => {
    const { mutate } = useSWRConfig();
    const { getToken } = useAuth();
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const subscriptionRef = useRef<any>(null);
    const recentIdsRef = useRef<Set<string>>(new Set());
    const [realtimeStatus, setRealtimeStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting');
    const mountedRef = useRef(true);

    useEffect(() => {
        audioRef.current = new Audio(`/messageSound.mp3?v=${Date.now()}`);
        audioRef.current.load();
    }, []);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {

        if (!isEnabled || !currentUserId || !supabase) {
            console.log("⏸️ Realtime disabled");
            return;
        }

        console.log("✅ All conditions met, setting up realtime for user:");

        let tokenRefreshInterval: NodeJS.Timeout | null = null;

        const playNotification = () => {
            audioRef.current?.play().catch(() => { });
        };

        const normalizeMessage = (raw: any, usersById: Record<string, any>) => ({
            id: raw.id,
            text: raw.message ?? raw.text ?? "",
            senderId: raw.senderId ?? raw.sender_id,
            recipientId: raw.recipientId ?? raw.recipient_id,
            isRead: raw.isRead ?? raw.is_read ?? false,
            createdAt: raw.createdAt ?? raw.created_at,
            sender: usersById[raw.senderId] ?? usersById[raw.sender_id] ?? null,
            recipient: usersById[raw.recipientId] ?? usersById[raw.recipient_id] ?? null,
        });

        const setupRealtime = async () => {
            try {
                // Clean up previous subscription
                if (subscriptionRef.current) {
                    try {
                        await supabase.removeChannel(subscriptionRef.current);
                        console.log("🔌 Previous subscription removed");
                    } catch (e) {
                        console.warn("Error removing previous channel:", e);
                    }
                    subscriptionRef.current = null;
                }

                const channel = supabase
                    .channel(`messages-${currentUserId}`)
                    .on(
                        'postgres_changes',
                        {
                            event: 'INSERT',
                            schema: 'public',
                            table: 'Message',
                            filter: `recipientId=eq.${currentUserId}`
                        },
                        (payload: any) => {
                            if (!mountedRef.current) {
                                return;
                            }

                            const incoming = payload.new;

                            if (!incoming) {
                                console.warn("⚠️ payload.new is empty/undefined");
                                return;
                            }

                            if (incoming.id && recentIdsRef.current.has(String(incoming.id))) {
                                console.log("🔁 Duplicate message ignored:", incoming.id);
                                return;
                            }

                            if (incoming.id) {
                                recentIdsRef.current.add(String(incoming.id));
                                setTimeout(() => recentIdsRef.current.delete(String(incoming.id)), 10000);
                            }

                            playNotification();
                            toast.info("New message received");

                            // Mutate ALL keys that start with /api/messages/home (including pagination params)
                            mutate(
                                (key) => typeof key === "string" && key.startsWith("/api/messages/home"),
                                async (current: any) => {
                                    if (!current) return current;

                                    // Build usersById map
                                    const usersById: Record<string, any> = {};
                                    current.allUsers?.forEach((u: any) => (usersById[u.id] = u));
                                    current.connections?.forEach((u: any) => (usersById[u.id] = u));

                                    const normalized = normalizeMessage(incoming, usersById);
                                    const partnerId = normalized.senderId;

                                    // Clone the social conversations array
                                    const updatedSocial = [...(current.socialConversations ?? [])];

                                    // Find existing conversation
                                    const idx = updatedSocial.findIndex(
                                        (c: any) => c.userId === partnerId
                                    );

                                    if (idx !== -1) {
                                        // Update existing conversation - move to top
                                        const existing = updatedSocial[idx];
                                        updatedSocial.splice(idx, 1);
                                        updatedSocial.unshift({
                                            ...existing,
                                            latestMessage: normalized,
                                        });
                                    } else {
                                        // New conversation - add to top
                                        updatedSocial.unshift({
                                            userId: partnerId,
                                            latestMessage: normalized,
                                        });
                                    }

                                    return {
                                        ...current,
                                        socialConversations: updatedSocial,
                                    };
                                },
                                { revalidate: false }
                            );

                            // Update notification count
                            mutate("/api/users/me/notif-count");
                        }
                    )
                    .subscribe((status: string) => {
                        if (!mountedRef.current) return;

                        console.log("📡 Subscription status:", status);

                        if (status === 'SUBSCRIBED') {
                            setRealtimeStatus('connected');
                            console.log("✅ CONNECTED - Ready to receive messages");
                        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                            setRealtimeStatus('disconnected');
                            console.warn("⚠️ Disconnected");
                        } else if (status === 'CLOSED') {
                            console.log("🔴 Channel CLOSED");
                            setRealtimeStatus('disconnected');
                        }
                    });

                subscriptionRef.current = channel;
                console.log("✅ Subscribed to Postgres changes for recipient:", currentUserId);

                // Clear any existing interval
                if (tokenRefreshInterval) {
                    clearInterval(tokenRefreshInterval);
                }

                // Refresh token every 50 minutes (before 60min expiry)
                tokenRefreshInterval = setInterval(async () => {
                    if (!mountedRef.current) return;

                    try {
                        const token = await getToken({ template: 'supabase' });
                        if (token) {
                            await supabase.realtime.setAuth(token);
                        }
                    } catch (err) {
                        console.error("❌ Error refreshing token:", err);
                    }
                }, 50 * 60 * 1000); // 50 minutes

            } catch (err) {
                console.error("❌ Error setting up Postgres realtime:", err);
            }
        };

        setupRealtime();

        return () => {
            console.log("🧹 Cleanup starting");
            mountedRef.current = false;

            if (tokenRefreshInterval) {
                clearInterval(tokenRefreshInterval);
            }

            if (subscriptionRef.current) {
                try {
                    supabase.removeChannel(subscriptionRef.current);
                    console.log("🔌 Realtime channel removed");
                } catch (e) {
                    console.warn("Error cleaning up realtime", e);
                }
                subscriptionRef.current = null;
            }
        };
    }, [currentUserId, isEnabled, supabase, mutate, getToken]);

    return realtimeStatus;
};