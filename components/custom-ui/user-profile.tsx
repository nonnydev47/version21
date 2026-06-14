/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ThemeButton } from './setTheme';
import { AlertModal } from './modals/alert-modal';
import { toast } from 'sonner';
import { navLinks, socialMedia } from '@/lib/data';
import { LanguageSwitcher } from './language-switcher';
import { useRootUser } from '@/hooks/useRootUser';
import { guestUser } from '@/lib/server/getUserCached';
import { createClient } from '@/utils/supabase/client';

export const UserProfileAndAuth = () => {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [openNav, setOpenNav] = useState(false);
    const [loading, setLoading] = useState(false);
    const { mutateRootUser } = useRootUser();
    const supabase = createClient();

    const { isSignedIn } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();

    const redirectUrl = useMemo(() => {
        const query = searchParams.toString();
        return query ? `${pathname}?${query}` : pathname;
    }, [pathname, searchParams]);

    const doSignOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        mutateRootUser(guestUser, false);
        router.push('/');
    }, [supabase, mutateRootUser, router]);

    const handleSignOut = useCallback(async () => {
        setLoading(true);
        try {
            await doSignOut();
            toast.success('Logged out successfully');
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : 'Failed to sign out. Please try again.';
            toast.error(message);
            console.error('Sign out error:', error);
        } finally {
            setLoading(false);
            setOpen(false);
        }
    }, [doSignOut]);

    const handleSignInClick = useCallback(() => {
        setOpenNav(false);
        router.push(`/auth?mode=login&next=${encodeURIComponent(redirectUrl)}`);
    }, [redirectUrl, router]);

    const handleSignUpClick = useCallback(() => {
        setOpenNav(false);
        router.push(`/auth?mode=signup&next=${encodeURIComponent(redirectUrl)}`);
    }, [redirectUrl, router]);

    return (
        <>
            <div className="absolute">
                <AlertModal
                    isOpen={open}
                    onClose={() => setOpen(false)}
                    onConfirm={handleSignOut}
                    loading={loading}
                />
            </div>

            {/* MOBILE MENU */}
            <Sheet
                open={openNav}
                onOpenChange={(isOpen) => {
                    setOpenNav(isOpen);
                }}
            >
                <SheetTrigger asChild
                    className='lg:hidden'
                >
                    <Button variant={'outline'} size={'icon'} className='cursor-pointer bg-white hover:bg-gray-50 dark:bg-gray-50 dark:hover:bg-white hover:drop-shadow-sm'>
                        <Menu className='dark:text-black' />
                    </Button>
                </SheetTrigger>
                <SheetContent
                    className='pt-3 w-[85%] max-w-sm z-50 pr-1! xs:pl-3.5! xs:pr-3!'
                    onInteractOutside={(event) => {
                        // Prevent closing if the click is on the scrollbar gutter
                        if (event.target instanceof HTMLElement) {
                            const isScrollbarClick =
                                event.target.classList.contains("radix-scroll-lock") ||
                                event.target === document.documentElement ||
                                event.target === document.body;
                            if (isScrollbarClick) {
                                event.preventDefault();
                            }
                        }
                    }}
                >
                    <SheetHeader className='flex-row justify-between border-b mx-1 box-shadow-2xl box-shadow-gray-500 pb-5 shrink-0 px-3'>
                        <SheetTitle className='font-inter uppercase'> Menu</SheetTitle>
                        <SheetClose className='cursor-pointer group hover:text-red-500 transition-colors'>
                            <X className="transition-colors stroke-3" />
                        </SheetClose>
                    </SheetHeader>

                    <SheetDescription className='sr-only'>
                        This is a description for the navigation menu.
                    </SheetDescription>

                    {/* NAVLINKS AND AUTH BUTTONS */}
                    <div className='px-1 space-y-10 grow overflow-y-auto scrollbar-thin mx-1 pt-4 pb-2 '>
                        {/* NAVLINKS */}
                        <div className='flex flex-col gap-y-4 px-1'>
                            {navLinks.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <div
                                        key={link.label}
                                        className={cn('w-full', link.label === 'Circles' ? 'border-t-3 pt-1.5' : '')}
                                    >
                                        <SheetClose asChild>
                                            <Link
                                                href={link.href}
                                                className={cn('flex items-center gap-x-2 px-3 py-2 dark:text-cssWhite  dark:hover:text-ourBlack rounded-md transition-colors justify-between group', (pathname == link.href || (link.href !== '/' && pathname.match(link.href))) ? 'bg-white dark:text-black/90' : 'hover:bg-gray-50 dark:hover:text-black dark:hover:bg-gray-50/80')}
                                            >
                                                <Icon className={cn('h-6 w-6', (pathname == link.href || (link.href !== '/' && pathname.match(link.href))) ? "" : "group-hover:scale-105 dark:group-hover:scale-[1.08] transition-transform")} />
                                                <span className='font-inter'>{link.label}</span>

                                            </Link>
                                        </SheetClose>
                                    </div>
                                )
                            }
                            )}
                        </div>

                        {/* AUTH BUTTONS */}
                        {!isSignedIn ? (
                            <div className="flex flex-col gap-3 px-1">
                                <Button size="sm" className="w-full" onClick={handleSignInClick}>
                                    Login
                                </Button>
                                <Button
                                    size="sm"
                                    variant="buyAction"
                                    className="w-full"
                                    onClick={handleSignUpClick}
                                >
                                    Sign Up
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3 px-3">
                                <SheetClose asChild>
                                    <Button
                                        onClick={() => setOpen(true)}
                                        variant="destructive"
                                        className="text-white cursor-pointer dark:bg-red-600"
                                    >
                                        Sign Out
                                    </Button>
                                </SheetClose>
                                <SheetClose asChild>
                                    <Button asChild>
                                        <Link href="/dashboard">Dashboard</Link>
                                    </Button>
                                </SheetClose>
                            </div>
                        )}

                        {/* SOCIAL MEDIA LINKS */}
                        <div className='flex flex-wrap justify-center gap-4'>
                            {socialMedia.map((social) => {
                                const Icon = social.icon;
                                return (
                                    <Button
                                        variant={'outline'}
                                        key={social.label}
                                        size={'icon'}
                                        asChild
                                        className='hover:bg-gray-200 group dark:hover:text-black bg-white'
                                    >
                                        <Link href={social.href}>
                                            <Icon className='group-hover:scale-125 transition-transform dark:text-black/90' />
                                        </Link>
                                    </Button>
                                )
                            })}
                        </div>
                    </div>

                    <SheetFooter className='border-t-2 mt-3 shrink-0 px-2!'>
                        <div className='w-full flex justify-between items-center pr-3! xs:pr-5!'>
                            <ThemeButton />

                            {/* LANGUAGE SWITCHER */}
                            <LanguageSwitcher />
                        </div>
                    </SheetFooter>
                </SheetContent>
            </Sheet >
        </>
    )
}
