/* eslint-disable @typescript-eslint/no-explicit-any */
import { Message, Payment, PriceNegotiation } from '@/lib/generated/prisma';
import { useEffect, useState } from 'react';

export function useTransactionChatRoom(
    transactionRoomId: string | undefined,
    supabase: any,
    participantId: string | undefined
) {
    const [status, setStatus] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<Message[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [negotiations, setNegotiations] = useState<PriceNegotiation[]>([]);
    const [hasPending, setHasPending] = useState(false);
    const [incoming, setIncoming] = useState(false);
    const [latestNegotiation, setLatestNegotiation] = useState<PriceNegotiation | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

    useEffect(() => {
        if (!transactionRoomId || !supabase || !participantId) return;

        let channel: any;

        const handleVisibility = async () => {
            if (document.visibilityState === "visible") {
                // Supabase auto-reconnects on visibility, but you can manually reconnect if needed
                if (supabase.realtime.connection?.readyState !== 1) {
                    try {
                        await supabase.realtime.connect();
                    } catch (err) {
                        console.error("❌ Reconnection Error:", err);
                    }
                }
            }
        };

        const init = async () => {
            try {
                // ✅ No token needed - Supabase Auth is already authenticated
                // The supabase client uses the session cookie automatically

                // Realtime Switchboard
                channel = supabase
                    .channel(`room-activity-${transactionRoomId}`)
                    .on(
                        'postgres_changes',
                        {
                            event: 'INSERT',
                            schema: 'public',
                            table: 'TransactionMessage',
                            filter: `transactionChatRoomId=eq.${transactionRoomId}`,
                        },
                        (payload: any) => {
                            setMessages((prev) => [...prev, payload.new]);
                        }
                    )
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'PriceNegotiation',
                            filter: `transactionChatRoomId=eq.${transactionRoomId}`,
                        },
                        (payload: any) => {
                            loadData();
                            setLatestNegotiation(payload.new);
                        }
                    )
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'Payment',
                            filter: `transactionChatRoomId=eq.${transactionRoomId}`,
                        },
                        (payload: any) => {
                            setPayments((prev) => {
                                const exists = prev.find(p => p.id === payload.new.id);
                                if (exists) return prev.map(p => p.id === payload.new.id ? payload.new : p);
                                return [...prev, payload.new];
                            });
                        }
                    )
                    .subscribe((status: string, err?: any) => {
                        console.log(`📡 Realtime Subscription Status: ${status}`);
                        if (err) console.error("❌ Subscription Error:", err);
                    });

                await loadData();
            } catch (err) {
                console.error("❌ Hook Init Error:", err);
            }
        };

        const loadData = async () => {
            try {
                const { data, error } = await supabase
                    .from("TransactionChatRoom")
                    .select(`
                        *, 
                        TransactionMessage(*), 
                        PriceNegotiation(*), 
                        Payment(*)
                    `)
                    .eq("id", transactionRoomId)
                    .single();

                if (error) {
                    console.error("❌ Snapshot Error:", error.message);
                    return;
                }

                if (data) {
                    setStatus(data.status);
                    setMessages(data.TransactionMessage || []);
                    setPayments(data.Payment || []);

                    if (data?.Payment?.length > 0) {
                        setPaymentStatus(data.Payment[0].status);
                    }

                    const allNegs = data.PriceNegotiation || [];
                    const sorted = [...allNegs].sort((a: any, b: any) =>
                        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    );

                    const latest = sorted[0] || null;
                    setLatestNegotiation(latest);

                    if (latest && latest.status === 'PENDING') {
                        setNegotiations([latest]);
                        const isMine = latest.proposedByUserId === participantId;
                        setHasPending(isMine);
                        setIncoming(!isMine);
                    } else {
                        setNegotiations([]);
                        setHasPending(false);
                        setIncoming(false);
                    }
                }
            } catch (err) {
                console.error("❌ Load Data Error:", err);
            }
        };

        document.addEventListener("visibilitychange", handleVisibility);
        init();

        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
            if (channel) supabase.removeChannel(channel);
        };

    }, [transactionRoomId, supabase, participantId]);

    return {
        status,
        messages,
        payments,
        negotiations,
        latestNegotiation,
        hasPending,
        incoming,
        paymentStatus
    };
}