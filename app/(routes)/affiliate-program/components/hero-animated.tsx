'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { AffiliateApplicationDialog } from '../how-it-works/components/affiliate-multi-step'
import { useState, useRef, useEffect } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/hooks/use-auth'
import { ArrowRight } from 'lucide-react'
import { usePathname } from 'next/navigation'

interface PageProps {
    isAffiliate?: boolean
}

export default function HeroAnimated({ isAffiliate }: PageProps) {
    const { isSignedIn } = useUser()
    const [open, setOpen] = useState(false)
    const contentRef = useRef<HTMLDivElement>(null)
    const [contentIn, setContentIn] = useState(false)
    const pathname = usePathname()

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setContentIn(true)
                    }
                })
            },
            { threshold: 0.2 }
        )

        if (contentRef.current) {
            observer.observe(contentRef.current)
        }

        return () => observer.disconnect()
    }, [])

    const handleCTAClick = () => {
        if (!isSignedIn) {
            toast.info('Please login to apply..')
            return
        }

        if (isSignedIn && !isAffiliate) {
            setOpen(true)
        }
    }

    return (
        <>
            <style>{`
                @keyframes fade-up {
                    from {
                        opacity: 0;
                        transform: translateY(24px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fade-up-stagger {
                    from {
                        opacity: 0;
                        transform: translateY(24px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .hero-title {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .hero-subtitle {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
                    opacity: 0;
                }

                .hero-buttons {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
                    opacity: 0;
                }

                .content-not-in {
                    opacity: 0;
                }
            `}</style>

            <section className="relative w-full flex items-center px-4 sm:px-6 py-32 min-h-[calc(100vh-5.5rem)] overflow-hidden sm:mt-2 sm:w-[98%] lg:w-full sm:mx-auto sm:rounded-2xl bg-[#010a03]">
                {/* Background image - Anchored to the bottom-right corner */}
                <div
                    className="absolute bottom-0 right-0 w-full sm:w-[50%] h-[50%] sm:h-[75%] bg-cover bg-center bg-no-repeat opacity-[0.18] pointer-events-none mix-blend-screen"
                    style={{
                        backgroundImage:
                            'url("https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&h=900&fit=crop")',
                    }}
                />

                {/* Dark neon green scrim overlay for flawless readability */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#010a03]/95 via-[#021707]/85 to-[#010a03]/95 pointer-events-none" />

                {/* Background layers */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Radial gradients - Enhanced for a richer neon atmosphere */}
                    <div className="absolute top-0 right-1/3 w-96 h-96 bg-green-500/20 rounded-full blur-3xl opacity-80" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl opacity-60" />

                    {/* Grid overlay */}
                    <div
                        className="absolute inset-0 opacity-[0.12]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, #22c55e44 1px, transparent 1px), linear-gradient(to bottom, #22c55e44 1px, transparent 1px)',
                            backgroundSize: '60px 60px',
                        }}
                    />
                </div>

                {/* Content */}
                <div
                    ref={contentRef}
                    className={`relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center ${contentIn ? '' : 'content-not-in'
                        }`}
                >
                    <h1
                        className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight ${contentIn ? 'hero-title' : 'opacity-0'
                            }`}
                    >
                        <span className="text-white">Welcome to Our </span>
                        <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                            Affiliate Program
                        </span>
                    </h1>

                    <p
                        className={`mt-6 sm:mt-8 text-lg sm:text-xl text-gray-300 max-w-2xl leading-relaxed ${contentIn ? 'hero-subtitle' : 'opacity-0'
                            }`}
                    >
                        Earn money by sharing your supercharged referral code. Invite creators,
                        businesses, and entrepreneurs—earn commissions automatically whenever they
                        purchase a store. Track everything with real-time analytics.
                    </p>

                    {/* CTA Buttons */}
                    <div
                        className={`mt-10 sm:mt-12 flex flex-col sm:flex-row gap-4 justify-center ${contentIn ? 'hero-buttons' : 'opacity-0'
                            }`}
                    >
                        {isSignedIn && !isAffiliate ? (
                            <Button
                                size="lg"
                                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-black font-bold shadow-lg shadow-green-500/30 px-8 py-6 rounded-xl transition-all duration-300 group flex items-center gap-2"
                                onClick={handleCTAClick}
                            >
                                Apply for Affiliate Program
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        ) : (
                            <Button
                                size="lg"
                                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-black font-bold shadow-lg shadow-green-500/30 px-8 py-6 rounded-xl transition-all duration-300 group flex items-center gap-2"
                                asChild
                            >
                                <Link href={isSignedIn && isAffiliate ? '#dashboard' : `/auth?mode=signup&next=${encodeURIComponent(pathname)}`}>
                                    {isSignedIn && isAffiliate ? 'Go to Dashboard' : 'Get Started'}
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                        )}

                        <Button
                            size="lg"
                            variant="outline"
                            className="border-2 border-green-500/40 bg-white/5 hover:bg-green-500/10 text-white hover:text-green-300 font-bold px-8 py-6 rounded-xl transition-all duration-300 group flex items-center gap-2"
                            asChild
                        >
                            <Link href="/affiliate-program/how-it-works">
                                Learn How It Works
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Modals */}
                <AffiliateApplicationDialog open={open} setOpen={setOpen} />
            </section>
        </>
    )
}