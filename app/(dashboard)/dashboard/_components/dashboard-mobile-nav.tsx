"use client"

import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { dashLinks } from '@/lib/data';
import { ThemeButton } from '@/components/custom-ui/setTheme';
import { usePathname } from 'next/navigation'

export const DashboardMobileNav = () => {
    const [isMounted, setIsMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setIsMounted(true);
    }, [])

    if (!isMounted) {
        return (
            <div className='h-10 w-10 cursor-pointer bg-[#fffdfd] dark:bg-[whitesmoke] pointer-events-none animate-pulse rounded-md' />
        )
    }
    return (
        <Sheet>
            <SheetTrigger asChild
                className='lg:hidden'
            >
                <Button variant={'outline'} size={'icon'} className='cursor-pointer bg-white hover:bg-gray-50 dark:bg-gray-50 dark:hover:bg-white hover:drop-shadow-sm'>
                    <Menu className='dark:text-black' />
                </Button>
            </SheetTrigger>
            <SheetContent className='pt-2.5 w-[85%] max-w-sm z-50 pr-1! xs:pl-3.5! xs:pr-3!'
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
                <SheetHeader className='flex-row justify-between border-b shrink-0 px-4 h-16 items-end'>
                    <SheetTitle className='font-inter font-semibold tracking-wide'> Menu</SheetTitle>
                    <SheetClose className='cursor-pointer'>
                        <X />
                    </SheetClose>
                </SheetHeader>
                <SheetDescription className='sr-only'>
                    This is a description for the dashboard menu.
                </SheetDescription>
                <div className='pr-2 pl-1 space-y-10 grow overflow-y-auto scrollbar-thin mx-1 pt-4 pb-2'>
                    <div className='flex flex-col gap-y-4'>
                        {dashLinks.map((link) => {
                            const Icon = link.icon;
                            return (
                                <div
                                    key={link.label}
                                    className={cn('w-full',)}
                                >
                                    <SheetClose asChild>
                                        <Link
                                            href={link.href}
                                            className={cn('flex items-center gap-x-2 px-3 py-2 rounded-md transition-colors justify-between group', pathname == link.href ? 'bg-white' : 'hover:bg-gray-100 dark:hover:text-black')}
                                        >
                                            <Icon className='h-5 w-5 group-hover:scale-105 transition-transform' />
                                            <span className='font-inter'>{link.label}</span>

                                        </Link>
                                    </SheetClose>
                                </div>
                            )
                        }
                        )}
                    </div>
                </div>
                <div className='flex justify-end px-2 border-t-2 py-2 shrink-0'>
                    <ThemeButton />
                </div>
            </SheetContent>
        </Sheet>
    )
}
