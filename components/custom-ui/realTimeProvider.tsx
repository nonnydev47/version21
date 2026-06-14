"use client";
import { useUser } from "@/hooks/use-auth";
import { useSupabaseClient } from "@/lib/supabaseClient";
import { useMessageRealtime } from "@/hooks/useRealtimeMessages";
import { ReactNode } from "react";

interface RealtimeProviderProps {
    children: ReactNode;
    dbUserId?: string | null;
}

export function RealtimeProvider({ children, dbUserId }: RealtimeProviderProps) {
    const { isSignedIn, isLoaded } = useUser();
    const supabase = useSupabaseClient();

    // Only enable when client is ready
    const isRealtimeEnabled = !!dbUserId && !!isSignedIn && isLoaded && !!supabase;

    useMessageRealtime({
        currentUserId: dbUserId || "",
        isEnabled: isRealtimeEnabled,
        supabase: supabase!,
    });

    return <>{children}</>;
}