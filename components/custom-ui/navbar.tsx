'use client'

import { useCallback, useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowRightIcon, Loader2 } from 'lucide-react'
import { SlFeed } from 'react-icons/sl'
import { LuPackagePlus } from 'react-icons/lu'

import { Logo } from './logo'
import { UserProfileAndAuth } from './user-profile'
import { UserAvatar } from './user-avatar'
import { Button } from '../ui/button'
import { cn } from '@/lib/utils'
import { navLinks } from '@/lib/data'
import CirclesLoader from './circles-loader'

export const Navbar = () => {
    const pathname = usePathname()
    const router = useRouter()
    const isCirclesPage = pathname.includes('/circles')

    const [isMounted, setIsMounted] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [isNavigatingToCircles, setIsNavigatingToCircles] = useState(false)
    const [showFullLoader, setShowFullLoader] = useState(false)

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

    useEffect(() => setIsMounted(true), [])

    //  Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (loaderTimerRef.current) {
                clearTimeout(loaderTimerRef.current)
            }
        }
    }, [])

    //  Reset states when navigation completes (pathname changes)
    useEffect(() => {
        if (pathname.includes('/circles') && isNavigatingToCircles) {
            if (loaderTimerRef.current) {
                clearTimeout(loaderTimerRef.current)
            }
            setIsNavigatingToCircles(false)
            setShowFullLoader(false)
        }
    }, [pathname, isNavigatingToCircles])

    //  Handle circles navigation with delayed loader
    const handleCirclesClick = useCallback((e: React.MouseEvent) => {
        e.preventDefault()

        if (loaderTimerRef.current) {
            clearTimeout(loaderTimerRef.current)
        }

        setIsNavigatingToCircles(true)

        loaderTimerRef.current = setTimeout(() => {
            setShowFullLoader(true)
        }, 500)

        router.push('/circles')
    }, [router])

    if (pathname.startsWith('/circles/checkout')) {
        return null;
    }

    return (
        <>
            <nav
                className={cn(
                    'fixed top-0 inset-x-0 z-1000 h-18',
                    'border-b border-white/10 dark:border-white/10',
                    'transition-[background-color,box-shadow,transform] duration-500',
                    'will-change-transform circlesBottomNav pl-1.5 pr-3 lg:px-3',

                    // Light mode
                    'bg-linear-to-r from-white/80 via-[#ffffff] to-[#e9e9f6] text-black',

                    // Scrolled state
                    isScrolled &&
                    'bg-linear-to-r from-[#f3f3f3]/90 via-[#e7e7e7]/90 to-[#dcdcdc]/90 shadow-[0_4px_20px_rgba(0,0,0,0.08)]',

                    // Dark mode
                    'dark:from-[#0d0d0d]/80 dark:via-[#0b0b0b]/75 dark:to-[#0a0a0a]/80 dark:text-white',
                    isScrolled && 'dark:shadow-[0_4px_25px_rgba(0,255,180,0.15)]',
                )}
            >
                {/*  Backdrop blur layer (isolated, no jitter)  */}
                <div className="absolute inset-0 backdrop-blur-xl pointer-events-none" />

                {/*  Content layer  */}
                <div className="relative z-10 h-full w-full max-w-[76rem] mx-auto flex items-center justify-between pl-0.5 pr-2">
                    <Logo />

                    <div className="flex items-center gap-x-2 grow justify-end lg:justify-start">

                        {/* ── Desktop Nav */}
                        {!isMounted ? (
                            /* SSR skeleton — source identical */
                            <div className="hidden lg:flex items-center grow justify-center gap-x-4">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="h-6 w-17 bg-gray-400/40 animate-pulse rounded"
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="hidden lg:flex grow justify-center">
                                <div className={cn(
                                    "flex items-center gap-x-0.5 px-1 py-1 rounded-full",
                                    "bg-black/[0.06] dark:bg-white/[0.06]",
                                    "border border-black/[0.07] dark:border-white/[0.08]",
                                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-none",
                                )}>
                                    {navLinks.map((link) => {

                                        const isActive =
                                            pathname === link.href ||
                                            (link.href !== '/' && pathname.startsWith(link.href))
                                        const isCirclesLink = link.label === 'Circles'

                                        return (
                                            <Link
                                                key={link.label}
                                                href={link.href}
                                                onClick={isCirclesLink ? handleCirclesClick : undefined}
                                                className={cn(
                                                    // Base pill
                                                    'relative flex items-center gap-1.5 px-4 py-1.5 rounded-full',
                                                    'font-instrument text-[0.875rem] font-medium',
                                                    'transition-all duration-200 select-none whitespace-nowrap',

                                                    // Idle
                                                    'text-gray-500 dark:text-gray-400',
                                                    'hover:text-gray-800 dark:hover:text-gray-200',

                                                    // Active — raised chip for regular links
                                                    isActive && !isCirclesLink && [
                                                        'text-gray-900 dark:text-white',
                                                        'bg-white dark:bg-white/[0.11]',
                                                        'shadow-[0_1px_4px_rgba(0,0,0,0.10),0_0_0_0.5px_rgba(0,0,0,0.06)]',
                                                        'dark:shadow-[0_1px_4px_rgba(0,0,0,0.5),0_0_0_0.5px_rgba(255,255,255,0.08)]',
                                                    ],

                                                    // Circles — always emerald
                                                    isCirclesLink && [
                                                        'text-emerald-600 dark:text-emerald-400 font-semibold',
                                                        'hover:text-emerald-700 dark:hover:text-emerald-300',
                                                    ],

                                                    // Circles active chip
                                                    isCirclesLink && isActive && [
                                                        'bg-emerald-50 dark:bg-emerald-950/60',
                                                        'shadow-[0_1px_4px_rgba(52,211,153,0.18),0_0_0_0.5px_rgba(52,211,153,0.25)]',
                                                        'dark:shadow-[0_1px_4px_rgba(52,211,153,0.12),0_0_0_0.5px_rgba(52,211,153,0.2)]',
                                                    ],
                                                )}
                                            >
                                                {link.label}

                                                {/* Active indicator dot — regular links only */}
                                                {isActive && !isCirclesLink && (
                                                    <span className="w-[5px] h-[5px] rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
                                                )}

                                                {/* Circles arrow — source identical */}
                                                {isCirclesLink && (
                                                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                                                )}
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/*  Right Actions — source identical  */}
                        <div className="flex gap-x-2 items-center md:gap-x-4 shrink-0">
                            {/*  Circles Feed Button with Loading State */}
                            {!isCirclesPage && (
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
                            )}

                            {isCirclesPage && (
                                <Button
                                    className="bg-green-500 hover:bg-green-500/80 text-white shadow-[0_0_10px_rgba(0,255,180,0.25)]"
                                    size="icon"
                                    onClick={() => setIsOpen(true)}
                                >
                                    <LuPackagePlus className="h-4 w-4" />
                                </Button>
                            )}

                            <UserAvatar />
                            <UserProfileAndAuth />
                        </div>
                    </div>
                </div>
            </nav>

            {/*  Full Page Loader (only shows after 500ms) */}
            {showFullLoader && (
                <div className='z-999999 fixed inset-0 flex justify-center items-center'>
                    <div className='h-[50dvh] w-[50dvh] bg-white/90 flex justify-center items-center'>
                        <CirclesLoader
                            statusmessage="Initializing your circles page..."
                            url="/assets/hourglass.lottie"
                        />
                    </div>
                </div>
            )}
        </>
    )
}