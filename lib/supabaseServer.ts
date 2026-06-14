import { createClient, SupabaseClient } from "@supabase/supabase-js";

let serverSupabase: SupabaseClient | null = null;

export const getServerSupabase = () => {
    // Safeguard: only allow on server
    if (typeof window !== 'undefined') {
        throw new Error('getServerSupabase can only be used on the server side');
    }

    if (serverSupabase) return serverSupabase;

    serverSupabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: { persistSession: false },
        }
    );

    return serverSupabase;
};