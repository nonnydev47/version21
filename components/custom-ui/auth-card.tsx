'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, X, Mail, Lock, ChevronRight, Loader2 } from 'lucide-react';

interface AuthCardProps {
    initialMode?: 'login' | 'signup' | 'forgot' | 'success';
    next?: string;
}

export default function AuthCard({ initialMode = 'login', next = '/dashboard' }: AuthCardProps) {
    const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'success'>(initialMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
    const redirectTo =
        typeof next === 'string' && next.startsWith('/')
            ? next
            : '/dashboard';

    const router = useRouter();
    const supabase = createClient();

    // Clear message when switching modes
    useEffect(() => {
        setMessage(null);
    }, [mode]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (mode === 'forgot') {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/auth/reset-password`,
                });
                if (error) throw error;
                setMode('success');

            } else if (mode === 'signup') {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                    },
                });
                if (error) throw error;

                const isAlreadyRegistered = data?.user?.identities?.length === 0;
                const requiresConfirmation = data?.user && !data.user.email_confirmed_at;

                if (isAlreadyRegistered) {
                    setMessage({ type: 'error', text: 'An account with this email already exists. Try signing in.' });
                } else if (requiresConfirmation) {
                    // Email confirmation ON — callback route handles profile creation on link click
                    setPassword('');
                    setMode('success');
                } else if (data?.user) {
                    // Email confirmation OFF — profile must be created now via POST
                    // since the callback route won't be hit
                    try {
                        const res = await fetch('/auth/callback', { method: 'POST' });
                        const json = await res.json();
                        console.log('[Signup] Profile upsert result:', json.result);
                    } catch (profileErr) {
                        console.error('[Signup] Profile creation failed:', profileErr);
                        // Non-fatal — user is authenticated, redirect anyway
                    }
                    router.push(redirectTo);
                    router.refresh();
                }

            } else {
                // Login — just sign in, no profile creation needed
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                router.push(redirectTo);
                router.refresh();
            }
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message ?? 'Something went wrong. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setGoogleLoading(true);
        setMessage(null);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'select_account',
                    },
                },
            });
            if (error) throw error;
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message ?? 'Google sign-in failed.' });
            setGoogleLoading(false);
        }
    };

    const modeLabel = {
        login: { title: 'Welcome Back', sub: 'Enter your credentials to proceed' },
        signup: { title: 'Sign Up', sub: 'Initialize your MarketBlack account' },
        forgot: { title: 'Reset Access', sub: 'Recover your identity portal' },
        success: { title: 'Check Your Inbox', sub: '' },
    };

    return (
        <div className="fixed inset-0 z-[100] flex flex-col md:flex-row bg-white overflow-hidden">

            {/* ─── LEFT PANEL ─── */}
            <aside className="relative hidden md:flex md:w-1/2 bg-[#0a0a0a] items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0">
                    <Image
                        src="/assets/marketing/circlesAd1.png"
                        alt="MarketBlack Ecosystem"
                        fill
                        className="object-cover opacity-60"
                        priority
                    />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
                </div>

                <div className="relative z-10 max-w-md text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md mb-8 shadow-2xl relative">
                        <Image
                            src="/logos/mb_logo_white_body_black_bg.png"
                            alt="MarketBlack"
                            fill
                            className="object-cover opacity-60"
                            priority
                        />
                    </div>

                    <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-[0.9] mb-6 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
                        The Standard for <br />
                        <span className="text-[#228B22] drop-shadow-[0_0_25px_rgba(34,139,34,0.4)]">
                            Social Commerce.
                        </span>
                    </h1>

                    <p className="text-gray-200 text-sm font-medium leading-relaxed tracking-wide drop-shadow-md opacity-90">
                        The definitive ecosystem where elite creators, visionary brands, and the global community converge. One infrastructure. Infinite scale.
                    </p>
                </div>

                <div className="absolute bottom-10 left-10 flex items-center gap-2 z-10">
                    <div className="w-2 h-2 rounded-full bg-[#228B22] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">
                        MarketBLACK v2.0
                    </span>
                </div>
            </aside>

            {/* ─── RIGHT PANEL ─── */}
            <main className="flex-1 flex flex-col md:items-start p-8 md:pt-6 md:px-2 relative overflow-y-auto">

                {/* Back button */}
                <Link
                    href="/"
                    className="mb-8 md:mb-0 md:ml-auto md:mr-2 flex items-center gap-2 text-white hover:text-gray-100 transition-colors border rounded-md md:border-0 w-fit p-2 bg-black group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
                </Link>

                <div className="w-full max-w-[28.5rem] md:max-w-[30rem] mx-auto space-y-8 pb-4 md:-translate-y-4 md:px-4">

                    {/* ── SUCCESS STATE ── */}
                    {mode === 'success' ? (
                        <div className="flex flex-col justify-center min-h-[60vh] space-y-8">
                            <div className="space-y-4 text-center md:text-left">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-50 text-[#228B22] mb-4">
                                    <CheckCircle2 className="w-8 h-8" strokeWidth={2} />
                                </div>
                                <h2 className="text-3xl font-black text-black tracking-normal uppercase leading-none">
                                    Check Your Inbox
                                </h2>
                                <p className="text-gray-600 text-xs font-medium uppercase tracking-widest leading-relaxed">
                                    A verification link has been sent to{' '}
                                    <span className="text-black font-bold normal-case">{email || 'your email address'}</span>.
                                    Please activate your account to sign in.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <button
                                    type="button"
                                    onClick={() => { setMode('login'); setEmail(''); }}
                                    className="w-full h-14 rounded-2xl bg-[#0a0a0a] hover:bg-black text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    Proceed to Sign In
                                </button>
                                <p className="text-center">
                                    <button
                                        type="button"
                                        onClick={() => setMode('signup')}
                                        className="text-xs uppercase tracking-[0.2em] text-gray-500 hover:text-black transition-colors font-semibold"
                                    >
                                        Didn&apos;t receive it?{' '}
                                        <span className="text-[#228B22] ml-1">Try Again</span>
                                    </button>
                                </p>
                            </div>
                        </div>

                    ) : (
                        /* ── MAIN FORM STATE ── */
                        <>
                            <div className="space-y-1">
                                <h2 className="text-3xl font-black text-black tracking-normal uppercase leading-none">
                                    {modeLabel[mode].title}
                                </h2>
                                <p className="text-gray-600 text-xs font-medium uppercase tracking-widest">
                                    {modeLabel[mode].sub}
                                </p>
                            </div>

                            {/* Google OAuth — hidden on forgot mode */}
                            {mode !== 'forgot' && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleGoogleLogin}
                                        disabled={googleLoading || loading}
                                        className="w-full h-14 rounded-2xl border border-gray-100 bg-gray-50/90 hover:bg-white hover:border-gray-200 hover:shadow-xl hover:shadow-black/5 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {googleLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                                        ) : (
                                            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden>
                                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                                <path fill="#34A853" d="M12 23c3.11 0 5.71-1.01 7.61-2.74l-3.57-2.77c-1.01.69-2.25 1.12-4.04 1.12-3.11 0-5.75-2.11-6.69-4.94H1.71v2.88C3.61 20.12 7.51 23 12 23z" />
                                                <path fill="#FBBC05" d="M5.31 13.67c-.24-.72-.37-1.49-.37-2.29s.13-1.57.37-2.29V6.21H1.71C.62 8.38 0 10.37 0 12.42s.62 4.04 1.71 6.21l3.6-2.88z" />
                                                <path fill="#EA4335" d="M12 4.81c1.69 0 3.21.58 4.41 1.73l3.31-3.31C17.71 1.05 15.11 0 12 0 7.51 0 3.61 2.89 1.71 6.21l3.6 2.88c.94-2.83 3.58-4.94 6.69-4.94z" />
                                            </svg>
                                        )}
                                        <span className="text-xs font-bold text-gray-700">Continue with Google</span>
                                    </button>

                                    <div className="relative flex items-center gap-4">
                                        <div className="h-px flex-1 bg-gray-100" />
                                        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">OR</span>
                                        <div className="h-px flex-1 bg-gray-100" />
                                    </div>
                                </>
                            )}

                            {/* Form */}
                            <form onSubmit={handleAuth} className="space-y-5">
                                {/* Error / success message */}
                                {message && (
                                    <div
                                        role="alert"
                                        className={`relative p-4 pr-10 rounded-2xl text-[10px] font-black uppercase tracking-widest ${message.type === 'error'
                                            ? 'bg-red-50 text-red-500'
                                            : 'bg-green-50 text-green-600'
                                            }`}
                                    >
                                        {message.text}
                                        <button
                                            type="button"
                                            aria-label="Dismiss"
                                            onClick={() => setMessage(null)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:opacity-60 transition-opacity cursor-pointer"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    {/* Email */}
                                    <div className="space-y-2 group/input">
                                        <label
                                            htmlFor="email"
                                            className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 ml-1 group-focus-within/input:text-[#228B22] transition-colors"
                                        >
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none" />
                                            <input
                                                id="email"
                                                required
                                                type="email"
                                                autoComplete="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="you@example.com"
                                                className="w-full pl-12 h-14 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-[#228B22]/10 focus:border-[#228B22]/30 focus:outline-none transition-all text-sm font-semibold"
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    {mode !== 'forgot' && (
                                        <div className="space-y-2 group/input">
                                            <div className="flex justify-between items-center px-1">
                                                <label
                                                    htmlFor="password"
                                                    className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 group-focus-within/input:text-[#228B22] transition-colors"
                                                >
                                                    Password
                                                </label>
                                                {mode === 'login' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setMode('forgot')}
                                                        className="text-[9px] font-black uppercase text-green-700 hover:opacity-70 cursor-pointer tracking-wide"
                                                    >
                                                        Forgot Password?
                                                    </button>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none" />
                                                <input
                                                    id="password"
                                                    required
                                                    type="password"
                                                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    placeholder="••••••••"
                                                    minLength={mode === 'signup' ? 8 : undefined}
                                                    className="w-full pl-12 h-14 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-[#228B22]/10 focus:border-[#228B22]/30 focus:outline-none transition-all text-sm font-semibold"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading || googleLoading}
                                    className="w-full h-14 flex items-center justify-center gap-2 rounded-2xl bg-[#0a0a0a] hover:bg-black text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer group/btn"
                                >
                                    {loading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                                            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>

                                {mode === 'forgot' && (
                                    <button
                                        type="button"
                                        onClick={() => setMode('login')}
                                        className="w-full text-center text-[10px] font-black uppercase tracking-widest text-gray-700 hover:text-black transition-colors cursor-pointer"
                                    >
                                        Back to Login
                                    </button>
                                )}
                            </form>

                            {/* Mode switcher */}
                            {mode !== 'forgot' && (
                                <p className="text-center">
                                    <button
                                        type="button"
                                        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                                        className="text-xs uppercase tracking-[0.2em] text-gray-600 font-semibold"
                                    >
                                        {mode === 'login' ? (
                                            <>Not a member?{' '}<span className="text-[#228B22] ml-1 hover:font-bold cursor-pointer hover:text-green-800">Sign Up</span></>
                                        ) : (
                                            <>Already registered?{' '}<span className="text-[#228B22] ml-1 cursor-pointer hover:text-green-800 hover:font-bold">Sign In</span></>
                                        )}
                                    </button>
                                </p>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}