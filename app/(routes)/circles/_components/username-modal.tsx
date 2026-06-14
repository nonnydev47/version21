/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowBigLeftDash, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { DialogClose } from '@radix-ui/react-dialog';
import { useRouter } from 'next/navigation';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { RootUser } from '@/lib/server/getUserCached';
import { setUsername, checkUsername } from '@/app/actions/check-username';
import { cn } from '@/lib/utils';
import { mutate } from 'swr';

interface PageProps {
    userDetails: RootUser;
}

export function UsernameModal({ userDetails }: PageProps) {
    const [open, setOpen] = useState(false);
    const [username, setUsernameValue] = useState('');
    const [name, setNameValue] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [usernameError, setUsernameError] = useState<string | null>(null);
    const [nameError, setNameError] = useState<string | null>(null);
    const router = useRouter();

    const [usernameChecking, setUsernameChecking] = useState(false);
    const [usernameTaken, setUsernameTaken] = useState<boolean | null>(null);

    useEffect(() => {
        if (!userDetails || !userDetails.id) return;
        const usernameMissing = !userDetails.username || userDetails.username.toLowerCase() === 'guest';
        if (usernameMissing) {
            setOpen(true);
            setNameValue(userDetails.name || '');
        }
    }, [userDetails]);

    useEffect(() => {
        // Reset availability state whenever username changes
        setUsernameTaken(null);

        const trimmed = username.trim();

        // Don't check if it won't pass local validation anyway
        if (!trimmed || validateUsername(trimmed)) return;

        const timer = setTimeout(async () => {
            setUsernameChecking(true);
            try {
                const taken = await checkUsername(trimmed);
                setUsernameTaken(taken);
                if (taken) setUsernameError('Username already taken');
                else setUsernameError(null);
            } catch {
                // Silently fail — server will catch it on submit too
            } finally {
                setUsernameChecking(false);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [username]);

    // Inline validation
    const validateUsername = (val: string) => {
        if (!val.trim()) return null; // only show on blur or submit
        if (/\s/.test(val)) return 'No spaces allowed';
        if (val.length < 3) return 'At least 3 characters';
        if (val.length > 30) return 'Max 30 characters';
        if (!/^[a-zA-Z0-9_]+$/.test(val)) return 'Letters, numbers, and _ only';
        return null;
    };

    const handleSave = async () => {
        // Reset
        setUsernameError(null);
        setNameError(null);

        if (!userDetails?.id) {
            toast.error('Unauthorized request. Please refresh and try again.');
            return;
        }

        const uErr = validateUsername(username);
        if (!name.trim()) { setNameError('What do we call you?'); return; }
        if (!username.trim()) { setUsernameError('Pick a username'); return; }
        if (uErr) { setUsernameError(uErr); return; }

        setIsSaving(true);
        try {
            await setUsername(username, name, userDetails.id);
            await mutate(
                '/api/users/raw-data',
                (current: RootUser | undefined) =>
                    current ? { ...current, username, name } : current,
                { revalidate: true }
            );
            toast.success('You\'re in. Welcome to the Marketblack community!');
            setOpen(false);
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to save. Try again.';
            toast.error(errorMsg);
            setUsernameError(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleOpenChange = (isOpen: any) => {
        if (!isOpen && (!userDetails?.username || userDetails.username.toLowerCase() === 'Guest')) {
            toast.error('Please set your username to continue');
            return;
        }
        setOpen(isOpen);
    };

    const usernameValid =
        username.length >= 4 &&
        !validateUsername(username) &&
        usernameTaken === false;

    if (!open) return null;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                className="p-0 max-w-sm w-[95%] overflow-hidden rounded-2xl border border-black/8 dark:border-white/8 shadow-2xl bg-white dark:bg-[#0d0d0d] mx-auto"
                onInteractOutside={(e) => e.preventDefault()}
            >
                {/* ── TOP BAND ── */}
                <div className="relative bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 px-6 pt-5 pb-8 overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-white/10" />
                    <div className="absolute bottom-2 -left-4 w-16 h-16 rounded-full bg-white/8" />

                    {/* Back button */}
                    <DialogClose asChild>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={() => router.push('/')}
                                    className="relative z-10 flex items-center gap-1.5 text-white/70 hover:text-white transition-colors text-xs font-medium"
                                >
                                    <ArrowBigLeftDash className="w-4 h-4" />
                                    Back to home
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>Go back to home</TooltipContent>
                        </Tooltip>
                    </DialogClose>

                    {/* Avatar mark */}
                    <div className="relative z-10 mt-4 mb-3 w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl shadow-inner border border-white/20">
                        👋
                    </div>

                    <DialogHeader className="relative z-10 space-y-1">
                        <DialogTitle className="text-xl font-bold text-white leading-snug">
                            Introduce yourself
                        </DialogTitle>
                        <p className="text-sm text-white/75 leading-relaxed">
                            Your username is how the circles community will know you.
                        </p>
                    </DialogHeader>
                </div>

                {/* ── FORM ── */}
                <div className="px-6 py-6 space-y-5">
                    {/* Name field */}
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="name"
                            className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500"
                        >
                            Full name
                        </Label>
                        <Input
                            id="name"
                            placeholder="e.g. Tunde Balogun"
                            value={name}
                            onChange={(e) => {
                                setNameValue(e.target.value);
                                if (nameError) setNameError(null);
                            }}
                            disabled={isSaving}
                            className={cn(
                                "h-11 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border transition-colors",
                                "placeholder:text-gray-400 dark:placeholder:text-gray-600",
                                "focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-0",
                                nameError
                                    ? "border-red-400 dark:border-red-500/70"
                                    : "border-gray-200 dark:border-white/10"
                            )}
                        />
                        {nameError && (
                            <p className="flex items-center gap-1 text-xs text-red-500">
                                <AlertCircle className="w-3 h-3" />
                                {nameError}
                            </p>
                        )}
                    </div>

                    {/* Username field */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="username"
                                className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500"
                            >
                                Username
                            </Label>
                            <span className={cn(
                                "text-xs tabular-nums transition-colors",
                                username.length > 28
                                    ? "text-red-400"
                                    : "text-gray-400 dark:text-gray-600"
                            )}>
                                {username.length}/30
                            </span>
                        </div>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-gray-600 select-none pointer-events-none">
                                @
                            </span>
                            <Input
                                id="username"
                                placeholder="yourhandle"
                                value={username}
                                onChange={(e) => {
                                    setUsernameValue(e.target.value);
                                    if (usernameError) setUsernameError(null);
                                }}
                                onBlur={() => {
                                    if (username) setUsernameError(validateUsername(username));
                                }}
                                disabled={isSaving}
                                maxLength={30}
                                className={cn(
                                    "h-11 pl-8 pr-9 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border transition-colors",
                                    "placeholder:text-gray-400 dark:placeholder:text-gray-600",
                                    "focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-0",
                                    usernameError || usernameTaken
                                        ? "border-red-400 dark:border-red-500/70"
                                        : usernameValid
                                            ? "border-emerald-400 dark:border-emerald-500/70"
                                            : "border-gray-200 dark:border-white/10"
                                )}
                            />
                            {/* Right-side icon: checking spinner → taken X → available ✓ */}
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                {usernameChecking ? (
                                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                                ) : usernameValid ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                ) : usernameTaken ? (
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                ) : null}
                            </div>
                        </div>
                        {usernameError ? (
                            <p className="flex items-center gap-1 text-xs text-red-500">
                                <AlertCircle className="w-3 h-3" />
                                {usernameError}
                            </p>
                        ) : usernameChecking ? (
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                                Checking availability…
                            </p>
                        ) : usernameTaken === false && username.length >= 3 ? (
                            <p className="flex items-center gap-1 text-xs text-emerald-500">
                                <CheckCircle2 className="w-3 h-3" />
                                @{username} is available
                            </p>
                        ) : (
                            <p className="text-xs text-gray-400 dark:text-gray-600">
                                Letters, numbers, and underscores only.
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || usernameChecking || usernameTaken === true}
                        className={cn(
                            "w-full h-11 rounded-xl font-semibold text-sm transition-all",
                            "bg-emerald-600 hover:bg-emerald-500 text-white",
                            "dark:bg-emerald-600 dark:hover:bg-emerald-500",
                            "shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30",
                            "disabled:opacity-60 disabled:cursor-not-allowed"
                        )}
                    >
                        {isSaving ? (
                            <span className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Saving…
                            </span>
                        ) : (
                            "Proceed"
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}