// lib/supabaseClient.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

let supabaseClientInstance: SupabaseClient | null = null;

export function useSupabaseClient() {
    const { getToken } = useAuth();
    const [client, setClient] = useState<SupabaseClient | null>(null);

    useEffect(() => {
        const initClient = async () => {
            if (!supabaseClientInstance) {
                console.log("🔵 Creating NEW Supabase client (singleton)");
                supabaseClientInstance = createClient(supabaseUrl, supabaseAnonKey, {
                    auth: {
                        persistSession: false,
                        autoRefreshToken: false,
                        detectSessionInUrl: false,
                    },
                });
            }

            // Get token and set it immediately
            const token = await getToken({ template: 'supabase' });
            if (token) {
                await supabaseClientInstance.realtime.setAuth(token);
                console.log("✅ Token set on realtime client");
            }

            setClient(supabaseClientInstance);
        };

        initClient();
    }, [getToken]);

    return client;
}