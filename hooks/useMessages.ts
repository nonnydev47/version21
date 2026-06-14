/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useCallback, useEffect, useRef } from "react";
import useSWR from "swr";

const fetcher = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch messages");
    return res.json();
};

export function useMessages(fallbackData?: any, options?: { refreshInterval?: number }) {
    const [socialOffset, setSocialOffset] = useState(0);
    const [businessOffset, setBusinessOffset] = useState(0);
    const [allConversations, setAllConversations] = useState({
        social: fallbackData?.socialConversations ?? [],
        business: fallbackData?.businessConversations ?? [],
        allUsers: fallbackData?.allUsers ?? [],
        connections: fallbackData?.connections ?? [],
    });

    const initializedRef = useRef(false);

    let url = "/api/messages/home";
    const params = new URLSearchParams();
    if (socialOffset > 0) params.append("socialOffset", socialOffset.toString());
    if (businessOffset > 0) params.append("businessOffset", businessOffset.toString());
    if (params.toString()) url += `?${params.toString()}`;

    const { data, error, mutate, isLoading } = useSWR(
        url,
        fetcher,
        {
            fallbackData,
            refreshInterval: options?.refreshInterval ?? 30000,
            dedupingInterval: 10000,
            revalidateOnFocus: true,
        }
    );

    // IMPORTANT: Update local state whenever SWR data changes (including realtime updates)
    useEffect(() => {
        if (data) {
            if (!initializedRef.current) {
                // First load - just set everything
                setAllConversations({
                    social: data.socialConversations ?? [],
                    business: data.businessConversations ?? [],
                    allUsers: data.allUsers ?? [],
                    connections: data.connections ?? [],
                });
                initializedRef.current = true;
            } else {
                // Subsequent updates (including realtime) - merge intelligently
                setAllConversations(prev => {
                    // For offset=0 (base page), replace completely
                    // This handles realtime updates and manual revalidations
                    if (socialOffset === 0 && businessOffset === 0) {
                        return {
                            social: data.socialConversations ?? [],
                            business: data.businessConversations ?? [],
                            allUsers: data.allUsers ?? [],
                            connections: data.connections ?? [],
                        };
                    }

                    // For paginated requests, append new items
                    return {
                        ...prev,
                        social: socialOffset > 0
                            ? [...prev.social, ...(data.socialConversations ?? [])]
                            : data.socialConversations ?? [],
                        business: businessOffset > 0
                            ? [...prev.business, ...(data.businessConversations ?? [])]
                            : data.businessConversations ?? [],
                    };
                });
            }
        }
    }, [data, socialOffset, businessOffset]);

    const loadMoreSocial = useCallback(() => {
        if (data?.hasMoreSocial && data?.nextSocialOffset !== null) {
            setSocialOffset(data.nextSocialOffset);
        }
    }, [data]);

    const loadMoreBusiness = useCallback(() => {
        if (data?.hasMoreBusiness && data?.nextBusinessOffset !== null) {
            setBusinessOffset(data.nextBusinessOffset);
        }
    }, [data]);

    return {
        data: {
            ...data,
            socialConversations: allConversations.social,
            businessConversations: allConversations.business,
            allUsers: allConversations.allUsers,
            connections: allConversations.connections,
        },
        error,
        mutate,
        isLoading,
        loadMoreSocial,
        loadMoreBusiness,
        hasMoreSocial: data?.hasMoreSocial ?? false,
        hasMoreBusiness: data?.hasMoreBusiness ?? false,
    };
}