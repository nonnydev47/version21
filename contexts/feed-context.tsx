// /context/feed-context.tsx
"use client";

import { FormattedContent, RawContent } from "@/types/mbSchema";
import { createContext, useContext, useCallback, useRef, ReactNode, useMemo } from "react";

// Union type that accepts both
export type FeedContent = FormattedContent;

export type FeedPushFn = (
    item: FeedContent,
    replaceId?: string
) => void;

export type FeedRollbackFn = (id: string) => void;

export type FeedMarkAsSentFn = (id: string) => void;

export type FeedReplaceFn = (tempId: string, realId: string, realContent?: FeedContent) => void;

type FeedContextValue = {
    pushNewContent: FeedPushFn;
    rollbackOptimistic: FeedRollbackFn;
    markOptimisticAsSent: FeedMarkAsSentFn;
    replaceOptimisticIdAndMarkSent: FeedReplaceFn;

    // Setters remain the same
    setPushNewContent: (fn: FeedPushFn) => void;
    setRollbackOptimistic: (fn: FeedRollbackFn) => void;
    setMarkOptimisticAsSent: (fn: FeedMarkAsSentFn) => void;
    setReplaceOptimisticIdAndMarkSent: (fn: FeedReplaceFn) => void;
};

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: ReactNode }) {
    // Use refs to store functions without causing re-renders
    const pushNewContentRef = useRef<FeedPushFn | null>(null);
    const rollbackOptimisticRef = useRef<FeedRollbackFn | null>(null);
    const markOptimisticAsSentRef = useRef<FeedMarkAsSentFn | null>(null);
    const replaceOptimisticIdAndMarkSentRef = useRef<FeedReplaceFn | null>(null);

    // Stable setter functions (never change reference)
    const setPushNewContent = useCallback((fn: FeedPushFn) => {
        pushNewContentRef.current = fn;
    }, []);

    const setRollbackOptimistic = useCallback((fn: FeedRollbackFn) => {
        rollbackOptimisticRef.current = fn;
    }, []);

    const setMarkOptimisticAsSent = useCallback((fn: FeedMarkAsSentFn) => {
        markOptimisticAsSentRef.current = fn;
    }, []);

    const setReplaceOptimisticIdAndMarkSent = useCallback((fn: FeedReplaceFn) => {
        replaceOptimisticIdAndMarkSentRef.current = fn;
    }, []);

    const pushNewContent = useCallback<FeedPushFn>((item, replaceId) => {
        if (pushNewContentRef.current) {
            pushNewContentRef.current(item, replaceId);
        } else {
            console.warn('[FeedContext] pushNewContent called before being initialized');
        }
    }, []);

    const rollbackOptimistic = useCallback<FeedRollbackFn>((id) => {
        if (rollbackOptimisticRef.current) {
            rollbackOptimisticRef.current(id);
        } else {
            console.warn('[FeedContext] rollbackOptimistic called before being initialized');
        }
    }, []);

    const markOptimisticAsSent = useCallback<FeedMarkAsSentFn>((id) => {
        if (markOptimisticAsSentRef.current) {
            markOptimisticAsSentRef.current(id);
        } else {
            console.warn('[FeedContext] markOptimisticAsSent called before being initialized');
        }
    }, []);

    const replaceOptimisticIdAndMarkSent = useCallback<FeedReplaceFn>((tempId, realId, realContent) => {
        if (replaceOptimisticIdAndMarkSentRef.current) {
            replaceOptimisticIdAndMarkSentRef.current(tempId, realId, realContent);
        } else {
            console.warn('[FeedContext] replaceOptimisticIdAndMarkSent called before being initialized');
        }
    }, []);

    //  Memoize the context value to prevent unnecessary re-renders
    const contextValue = useMemo<FeedContextValue>(() => ({
        pushNewContent,
        rollbackOptimistic,
        markOptimisticAsSent,
        replaceOptimisticIdAndMarkSent,
        setPushNewContent,
        setRollbackOptimistic,
        setMarkOptimisticAsSent,
        setReplaceOptimisticIdAndMarkSent,
    }), [
        pushNewContent,
        rollbackOptimistic,
        markOptimisticAsSent,
        replaceOptimisticIdAndMarkSent,
        setPushNewContent,
        setRollbackOptimistic,
        setMarkOptimisticAsSent,
        setReplaceOptimisticIdAndMarkSent,
    ]);

    return (
        <FeedContext.Provider value={contextValue}>
            {children}
        </FeedContext.Provider>
    );
}

export function useFeed() {
    const context = useContext(FeedContext);
    if (!context) {
        throw new Error('useFeed must be used within FeedProvider');
    }
    return context;
}