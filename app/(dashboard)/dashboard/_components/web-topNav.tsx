import { Bell } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { SlFeed } from 'react-icons/sl'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PageTitle } from './page-title'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { UserAvatar } from '@/components/custom-ui/user-avatar'

export const WebTopNav = () => {
    return (
        <div className='h-16 border-b-2 hidden md:flex items-center justify-between w-full px-3'>
            <PageTitle />
            <div className='gap-x-3 flex items-center'>
                <Button
                    className={cn(
                        'bg-white/80 text-black hover:bg-white hover:shadow-[0_0_8px_rgba(0,255,180,0.3)] ' +
                        'dark:bg-[#141414]/80 dark:hover:bg-[#1a1a1a] dark:text-green-400 transition-all',
                    )}
                    size="icon"
                    asChild
                >
                    <Link href="/circles">
                        <SlFeed
                            stroke="currentColor"
                            className={cn(
                                'w-4 h-4 text-green-600 dark:text-green-400',
                                'animate-pulse group-hover:animate-none'

                            )}
                        />
                    </Link>
                </Button>

                <Bell />

                <UserAvatar />
            </div>
        </div>
    )
}