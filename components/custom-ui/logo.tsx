'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { useTheme } from 'next-themes'

interface PageProps {
    page?: string;
}

export const Logo: React.FC<PageProps> = ({ page }) => {
    const { theme } = useTheme();

    const logoSrc =
        page == "dashboard" ? (
            theme === 'dark'
                ? '/logos/mb_white_text_transparent.svg'
                : '/logos/mb_white_text_transparent.svg'
        ) :
            (theme === 'dark'
                ? '/logos/mb_white_text_transparent.svg'
                : '/logos/mb_logo_black_text_transparent.svg')

    return (
        <Link
            className={cn('relative shrink-0',
                page == 'logo-circle' ? 'w-20 h-16 bg-mbGray px-2' : page == 'dashboard' ? 'h-24 w-24 flex ml-6' : 'h-16 w-20',
                'transform-gpu',
                'translate-y-0',)}
            href='/'
        >
            <Image
                src={logoSrc}
                alt="Market Black Logo"
                priority
                fill
                className='object-contain object-center'
                sizes="(max-width: 768px) 80px, 80px"
                style={{
                    position: 'absolute',
                    inset: 0,
                    height: '100%',
                    width: '100%',
                }}
            />
        </Link>

    )
}