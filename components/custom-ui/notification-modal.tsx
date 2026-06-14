'use client'

import { useUser } from '@/hooks/use-auth';
import { Bell } from 'lucide-react'
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { Button } from '../ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import Link from 'next/link';
import { toast } from 'sonner';

export const NotificationModal = () => {
    const { isSignedIn, isLoaded } = useUser();
    const [isMounted, setIsMounted] = useState(false);
    const pathname = usePathname()

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted || !isLoaded) return null;

    if (!isSignedIn) return null;

    if (pathname == '/circles') return null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer dark:text-blackShade" onClick={() => {
                toast.info('We are currently in development mode. We will update you shortly')
            }}>
                <Bell />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-white dark:text-blackShade px-2">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator className='dark:bg-gray-300' />
                <DropdownMenuItem asChild>
                    <Link href="/circles/profile" className='dark:text-blackShade font-medium '>Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/dashboard" className='dark:text-blackShade font-medium'>Dashboard</Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}