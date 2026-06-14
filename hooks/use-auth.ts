// hooks/use-auth.ts
'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';

interface UseAuthReturn {
    user: User | null;
    isSignedIn: boolean;
    isLoaded: boolean;
    signOut: (options?: { redirectUrl?: string }) => Promise<void>;
}

export function useAuth(): UseAuthReturn {
    const [user, setUser] = useState<User | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        // Get initial session
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
            setIsLoaded(true);
        });

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setIsLoaded(true);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signOut = useCallback(async (options?: { redirectUrl?: string }) => {
        await supabase.auth.signOut();
        if (options?.redirectUrl) {
            window.location.href = options.redirectUrl;
        }
    }, [supabase]);

    return {
        user,
        isSignedIn: !!user,
        isLoaded,
        signOut,
    };
}

export { useAuth as useUser };