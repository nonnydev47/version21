// app/(auth)/auth/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import AuthCard from "@/components/custom-ui/auth-card";

interface Props {
    searchParams: { [key: string]: string | string[] | undefined };
}

export default async function SignInPage({ searchParams }: Props) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const redirectTo =
        typeof searchParams.next === 'string' && searchParams.next.startsWith('/')
            ? searchParams.next
            : '/dashboard';

    if (user) {
        redirect(redirectTo);
    }

    const mode = searchParams.mode === 'signup' ? 'signup' : 'login';

    return (
        <div className="w-full max-w-md mx-auto relative z-10">
            <AuthCard initialMode={mode} next={redirectTo} />
        </div>
    );
}