/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { uploadAndCompressImage } from "@/lib/uploadAndCompressImage";

export function useConversationController({
    currentUserId,
    supabase,
    mutateMessages,
    globalMutate,
}: {
    currentUserId: string;
    supabase: any;
    mutateMessages: () => void;
    globalMutate?: (key: string) => void;
}) {
    // ====== STATE (copy 1:1) ======
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState<any>(null);
    const [conversation, setConversation] = useState<any[]>([]);
    const [optimisticMessages, setOptimisticMessages] = useState<any[]>([]);
    const [isLoadingConversation, setIsLoadingConversation] = useState(false);

    const [message, setMessage] = useState("");
    const [images, setImages] = useState<File[]>([]);
    const [video, setVideo] = useState<File | null>(null);
    const [files, setFiles] = useState<File[]>([]);
    const [isSending, setIsSending] = useState(false);

    const conversationChannelRef = useRef<any>(null);
    const closeTimerRef = useRef<number | null>(null);

    // ====== OPEN / CLOSE ======
    const openConversation = (conv: any) => {
        setSelectedConversation(conv);
        setIsDialogOpen(true);
    };

    const closeConversation = () => {
        setIsDialogOpen(false);

        if (closeTimerRef.current) {
            window.clearTimeout(closeTimerRef.current);
        }

        closeTimerRef.current = window.setTimeout(() => {
            setConversation([]);
            setOptimisticMessages([]);
            setSelectedConversation(null);
            setMessage("");
            setImages([]);
            setVideo(null);
            setFiles([]);
            closeTimerRef.current = null;
        }, 300);
    };

    const fetchConversation = useCallback(async () => {
        if (!selectedConversation) return [];

        const isSocial = "userId" in selectedConversation;
        let url = "/api/messages/conversation?";

        url += isSocial
            ? `userId=${selectedConversation.userId}`
            : `roomId=${selectedConversation.roomId}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch conversation");

        const data = await res.json();
        return Array.isArray(data) ? data : [];
    }, [selectedConversation]);

    const markUnreadAsRead = useCallback(async () => {
        if (!selectedConversation) return;

        const conv = selectedConversation;
        const isRead = conv.latestMessage.isRead;
        const isFromMe = conv.latestMessage.senderId === currentUserId;

        if (isRead || isFromMe) return;

        try {
            await fetch("/api/messages/mark-read", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    senderId: conv.latestMessage.senderId,
                    recipientId: currentUserId,
                    roomId: "roomId" in conv ? conv.roomId : null,
                }),
            });

            globalMutate?.("/api/users/me/notif-count");
        } catch {
            mutateMessages();
        }
    }, [selectedConversation, currentUserId, mutateMessages, globalMutate]);

    useEffect(() => {
        if (!isDialogOpen || !selectedConversation) return;

        let cancelled = false;

        (async () => {
            setIsLoadingConversation(true);
            setConversation([]);

            try {
                const messages = await fetchConversation();
                if (!cancelled) {
                    setConversation(messages);
                    await markUnreadAsRead();
                }
            } catch {
                if (!cancelled) setConversation([]);
            } finally {
                if (!cancelled) setIsLoadingConversation(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [isDialogOpen, selectedConversation, fetchConversation, markUnreadAsRead]);

    useEffect(() => {
        if (!isDialogOpen || !selectedConversation || !supabase || !currentUserId) return;
        if (!("userId" in selectedConversation)) return;

        const partnerId = selectedConversation.userId;

        if (conversationChannelRef.current) {
            supabase.removeChannel(conversationChannelRef.current);
        }

        const channel = supabase
            .channel(`conversation-${currentUserId}-${partnerId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "Message",
                    filter: `senderId=eq.${partnerId}`,
                },
                (payload: any) => {
                    const msg = payload.new;
                    if (msg?.recipientId !== currentUserId) return;

                    setConversation(prev => [msg, ...prev]);

                    fetch("/api/messages/mark-read", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            senderId: msg.senderId,
                            recipientId: currentUserId,
                            roomId: null,
                        }),
                    }).catch(() => { });

                    mutateMessages();
                }
            )
            .subscribe();

        conversationChannelRef.current = channel;

        return () => {
            supabase.removeChannel(channel);
            conversationChannelRef.current = null;
        };
    }, [isDialogOpen, selectedConversation, currentUserId, supabase, mutateMessages]);

    // Send message handler
    const sendMessage = async (messageText?: string) => {
        const textToSend = messageText?.trim() || "";

        if (!selectedConversation) {
            toast.error("Invalid conversation. Please reload.");
            return;
        }

        if (!textToSend && (images.length === 0 && !video && files.length === 0)) {
            toast.error("Please enter a message or media");
            return;
        }

        if (messageText !== undefined) {
            setMessage(messageText);
        }

        const isSocial = "userId" in selectedConversation;
        const recipientId = isSocial ? selectedConversation.userId : null;

        let imageUrls: string[] = [];
        let videoUrl: string | null = null;
        let fileUrls: string[] = [];

        const optimistic = {
            id: `optimistic-${Date.now()}`,
            message: textToSend,
            senderId: currentUserId,
            recipientId,
            createdAt: new Date().toISOString(),
            isRead: false,
            sender: { id: currentUserId, username: "You", profilePicture: null, isVerified: false },
            recipient: selectedConversation.latestMessage.recipient,
            images: images.map((img) => URL.createObjectURL(img)),
            video: video ? URL.createObjectURL(video) : null,
            files: files.map((f) => URL.createObjectURL(f)),
        };

        setOptimisticMessages((prev) => [optimistic, ...prev]);
        setIsSending(true);

        try {
            if (images.length > 0) {
                imageUrls = await Promise.all(
                    images.map((img) => uploadAndCompressImage(img, supabase))
                );
            }

            if (video) {
                videoUrl = await uploadAndCompressImage(video, supabase);
            }

            if (files.length > 0) {
                fileUrls = await Promise.all(
                    files.map((f) => uploadAndCompressImage(f, supabase))
                );
            }

            const res = await fetch("/api/messages/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: textToSend,
                    senderId: currentUserId,
                    recipientId,
                    status: "sent",
                    images: imageUrls,
                    video: videoUrl,
                    files: fileUrls,
                }),
            });

            if (res.ok) {
                toast.success('Message sent')
                const newMessage = await res.json();
                setOptimisticMessages((prev) =>
                    prev.filter((m) => m.id !== optimistic.id)
                );

                setConversation((prev) => [newMessage, ...prev]);
                setImages([]);
                setVideo(null);
                setFiles([]);
                setMessage(""); // Clear on success
            } else {
                setOptimisticMessages((prev) =>
                    prev.filter((m) => m.id !== optimistic.id)
                );
                toast.error('Failed to send message')
                console.error("Error sending message:");
            }
        } catch (err) {
            setOptimisticMessages((prev) =>
                prev.filter((m) => m.id !== optimistic.id)
            );
            optimistic.images.forEach(URL.revokeObjectURL);
            optimistic.files.forEach(URL.revokeObjectURL);
            if (optimistic.video) URL.revokeObjectURL(optimistic.video);

            console.error("Error sending message:", err);
            toast.error('Failed to send message')
        } finally {
            setIsSending(false);
        }
    };

    return {
        // dialog
        isDialogOpen,
        openConversation,
        closeConversation,

        // conversation
        selectedConversation,
        conversation,
        optimisticMessages,
        isLoadingConversation,

        // composer
        message,
        setMessage,
        images,
        setImages,
        video,
        setVideo,
        files,
        setFiles,
        isSending,

        // actions
        sendMessage,
    };
}
