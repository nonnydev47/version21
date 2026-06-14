'use client'

import React from 'react'
import Link from 'next/link'
import { dashLinks } from '@/lib/data'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/custom-ui/logo'

export const WebNav = () => {
    const pathname = usePathname()

    return (
        <div className="hidden md:block md:shrink-0 w-60 relative ">
            <div className="bg-blackShade fixed top-0 left-0 w-60 h-full z-30">
                {/* Logo */}
                <Logo page="dashboard" />

                {/* Links */}
                <div className="flex flex-col gap-y-6 px-4 mx-1 pt-8">
                    {dashLinks.map((link) => {
                        const Icon = link.icon
                        const isActive =
                            link.href === '/dashboard'
                                ? pathname === '/dashboard'
                                : link.href === '/' && pathname === '/dashboard'
                                    ? false
                                    : pathname.startsWith(link.href);

                        return (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={cn(
                                    'font-semibold flex gap-x-3 justify-between items-center rounded p-2 transition-colors',
                                    isActive ? 'bg-white text-black shadow-sm' : 'hover:bg-white/60  text-white/90'
                                )}
                            >
                                <span>{link.label}</span>
                                <Icon className={cn(isActive && 'text-primary')} />
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
