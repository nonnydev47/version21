'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { DashboardMobileNav } from './dashboard-mobile-nav'
import { SlFeed } from "react-icons/sl";
import { PageTitle } from './page-title';
import { UserAvatar } from '@/components/custom-ui/user-avatar';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
// import CirclesLoader from '../../circles/_components/circles-loader';

export const DashNavbar = () => {
    const router = useRouter()
    const [isMounted, setIsMounted] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [isNavigatingToCircles, setIsNavigatingToCircles] = useState(false)
    const [showFullLoader, setShowFullLoader] = useState(false)

    useEffect(() => setIsMounted(true), [])

    //  Use ref to store timer
    const loaderTimerRef = useRef<NodeJS.Timeout | null>(null)

    /*  Scroll handling (no jitter)  */
    useEffect(() => {
        let ticking = false

        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    setIsScrolled(window.scrollY > 18)
                    ticking = false
                })
                ticking = true
            }
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    //  Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (loaderTimerRef.current) {
                clearTimeout(loaderTimerRef.current)
            }
        }
    }, [])

    //  Handle circles navigation with delayed loader
    const handleCirclesClick = useCallback((e: React.MouseEvent) => {
        e.preventDefault()

        // Clear any existing timer
        if (loaderTimerRef.current) {
            clearTimeout(loaderTimerRef.current)
        }

        // Set navigating state (shows spinner in button)
        setIsNavigatingToCircles(true)

        // Show full loader only if navigation takes > 500ms
        loaderTimerRef.current = setTimeout(() => {
            setShowFullLoader(true)
        }, 500)

        // Navigate
        router.push('/circles')
    }, [router])


    return (
        <nav
            className={cn(
                'fixed top-0 inset-x-0 z-1000 h-18',
                'border-b border-white/10 dark:border-white/10',
                'transition-[background-color,box-shadow,transform] duration-500',
                'will-change-transform circlesBottomNav px-2.5',

                // Light mode
                'bg-linear-to-r from-gray-50 via-gray-50 to-gray-100 text-black shadow-sm',

                // Scrolled state
                isScrolled &&
                'bg-linear-to-r from-[#f3f3f3] via-[#e7e7e7] to-[#dcdcdc] shadow-[0_4px_20px_rgba(0,0,0,0.08)]',

                // Dark mode
                'dark:from-[#0d0d0d] dark:via-[#0b0b0b] dark:to-[#0a0a0a] dark:text-white',
                isScrolled && 'dark:shadow-[0_4px_25px_rgba(0,255,180,0.15)]',
            )}
        >
            <div className='flex h-full justify-between items-center'>
                <PageTitle />
                <div className='grow flex justify-end items-center gap-x-2'>
                    <button
                        onClick={handleCirclesClick}
                        disabled={isNavigatingToCircles}
                        className={cn(
                            "bg-white/90 hover:bg-gray-50 text-black dark:bg-[#141414]/80 dark:text-green-400 lg:hidden hover:drop-shadow-sm border h-10 w-10 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors cursor-pointer",
                            isNavigatingToCircles && "opacity-70 cursor-wait"
                        )}
                    >
                        {isNavigatingToCircles ? (
                            <Loader2 className="w-4 h-4 animate-spin text-green-600 dark:text-green-400" />
                        ) : (
                            <SlFeed className="w-4 h-4 text-green-600 dark:text-green-400" />
                        )}
                    </button>
                    <UserAvatar page={'dashboard-nav'} />
                    <DashboardMobileNav />
                </div>
            </div>

            {/* {showFullLoader && (
                <div className='z-999999 fixed inset-0 flex justify-center items-center'>
                    <div className='h-[50dvh] w-[50dvh] bg-white/90 flex justify-center items-center'>
                        <CirclesLoader
                            statusmessage="Initializing your circles page..."
                            url="/assets/hourglass.lottie"
                        />
                    </div>
                </div>
            )} */}
        </nav>

    )
}