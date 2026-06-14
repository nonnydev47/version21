'use client'

import { useEffect, useRef, useState } from 'react'
import { CustomCarousel } from './custom-carousel'
import Link from 'next/link'
import Image from 'next/image'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { TiChartBar } from 'react-icons/ti'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

/* ─── Types & helpers ───────────────────────────────────────────────────────── */
interface Slide {
    id: string
    image: string
    vendorUsername: string
    vendorAvatar: string
    trustScore: number
    impressions: string
    vendorId: string
}

const getTrustTier = (score: number) => {
    if (score >= 90) return { label: 'PRO', color: '#059669' }
    if (score >= 75) return { label: 'Excellent', color: '#16a34a' }
    if (score >= 60) return { label: 'Intermediate', color: '#ca8a04' }
    if (score >= 50) return { label: 'Learner', color: '#ea580c' }
    return { label: 'Poor', color: '#dc2626' }
}

function useInView(threshold = 0.15) {
    const ref = useRef<HTMLDivElement>(null)
    const [inView, setInView] = useState(false)
    useEffect(() => {
        if (!ref.current) return
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } },
            { threshold }
        )
        obs.observe(ref.current)
        return () => obs.disconnect()
    }, [threshold])
    return { ref, inView }
}

/* ─── VendorCard ─────────────────────────────────────────────────────────────── */
const VendorCard = ({ slide }: { slide: Slide }) => {
    const router = useRouter()
    const tier = getTrustTier(slide.trustScore)

    return (
        <>
            <style>{`
        .vc-root {
          position: relative;
          width: 100%;
          aspect-ratio: 3/4;
          height: 24rem;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.10);
          transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1),
                      box-shadow 0.35s ease;
          cursor: pointer;
          background: #f3f4f6;
        }
        .vc-root:hover {
          transform: translateY(-6px) scale(1.015);
          box-shadow: 0 20px 48px rgba(0,0,0,0.16), 0 0 0 1px rgba(34,197,94,0.15);
        }

        /* image zoom */
        .vc-img-wrap { position: absolute; inset: 0; overflow: hidden; }
        .vc-img-wrap img { transition: transform 0.65s cubic-bezier(0.23,1,0.32,1); }
        .vc-root:hover .vc-img-wrap img { transform: scale(1.07); }

        /* shimmer sweep */
        .vc-sweep {
          position: absolute; inset: 0;
          background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%);
          transform: translateX(-100%);
          transition: transform 0s;
          pointer-events: none;
        }
        .vc-root:hover .vc-sweep {
          transform: translateX(100%);
          transition: transform 0.75s ease;
        }

        /* trust badge */
        .vc-trust {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 11px; border-radius: 999px;
          background: rgba(255,255,255,0.96);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.3);
          box-shadow: 0 2px 10px rgba(0,0,0,0.12);
          font-size: 12px; font-weight: 700; color: #111827;
          cursor: default;
        }

        /* impressions badge */
        .vc-impressions {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 6px 11px; border-radius: 999px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          box-shadow: 0 2px 10px rgba(34,197,94,0.35);
          font-size: 12px; font-weight: 700; color: #fff;
        }

        /* bottom panel */
        .vc-panel {
          position: absolute; bottom: 0; left: 0; right: 0; z-index: 20;
          padding: 12px;
        }
        .vc-panel-inner {
          background: rgba(255,255,255,0.97);
          backdrop-filter: blur(20px);
          border-radius: 14px;
          padding: 12px 14px;
          border: 1px solid rgba(255,255,255,0.5);
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          transition: background 0.2s ease;
        }
        .vc-root:hover .vc-panel-inner { background: #fff; }

        /* expand on hover */
        .vc-expand {
          overflow: hidden;
          max-height: 0;
          opacity: 0;
          transition: max-height 0.32s ease, opacity 0.25s ease;
        }
        .vc-root:hover .vc-expand { max-height: 60px; opacity: 1; }

        /* arrow btn */
        .vc-arrow {
          width: 34px; height: 34px; border-radius: 50%;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 3px 10px rgba(34,197,94,0.35);
          transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
          flex-shrink: 0;
        }

        .tc-accent {
          background: linear-gradient(135deg,#16a34a 0%,#22c55e 60%,#4ade80 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .vc-root:hover .vc-arrow { transform: translateX(3px); }
      `}</style>

            <div className="block h-full">
                <div
                    className="vc-root"
                    onClick={() => router.push(`/circles/profile/${slide.vendorUsername}`)}
                >
                    {/* Image */}
                    <div className="vc-img-wrap">
                        <Image
                            src={slide.image}
                            alt={slide.vendorUsername}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                            className="object-cover"
                            priority
                        />
                    </div>

                    {/* Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none z-10" />

                    {/* Shimmer */}
                    <div className="vc-sweep z-30" />

                    {/* Top badges */}
                    <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-start">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="vc-trust">
                                        <span>Trust {slide.trustScore}</span>
                                        <span style={{ color: tier.color }}>{tier.label}</span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs text-sm">
                                    <p className="font-semibold mb-1">Trust Score</p>
                                    <p>Calculated from completed sales, revenue consistency, verified status, and marketplace behavior. Updated automatically.</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        <div className="vc-impressions">
                            <TiChartBar className="w-4 h-4" />
                            <span>{slide.impressions ?? '100M'}</span>
                        </div>
                    </div>

                    {/* Bottom panel */}
                    <div className="vc-panel">
                        <div className="vc-panel-inner">
                            <div className="flex items-center gap-3">
                                <Avatar className="w-11 h-11 border-2 border-white shadow-md ring-2 ring-green-400/40 flex-shrink-0">
                                    <AvatarImage src={slide.vendorAvatar || '/assets/user-avatar.png'} />
                                    <AvatarFallback className="text-sm font-bold bg-gradient-to-br from-green-400 to-emerald-500 text-white">
                                        {slide.vendorUsername?.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-900 text-sm truncate">
                                        {slide.vendorUsername ?? 'Vendor'}
                                    </p>
                                    <p className="text-[11px] text-gray-400 font-medium">View Profile</p>
                                </div>

                                <Link
                                    href={`/circles/profile/${slide.vendorUsername}`}
                                    onClick={e => e.stopPropagation()}
                                >
                                    <div className="vc-arrow">
                                        <ArrowRight className="w-4 h-4 text-white" />
                                    </div>
                                </Link>
                            </div>

                            {/* Expand on hover */}
                            <div className="vc-expand">
                                <div className="pt-3 mt-1 border-t border-gray-100">
                                    <p className="text-xs font-semibold text-center bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                        View Full Profile →
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

/* ─── TopVendors ─────────────────────────────────────────────────────────────── */
export const TopVendors = () => {
    const [vendors, setVendors] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const { ref: hRef, inView: hIn } = useInView(0.2)
    const { ref: bRef, inView: bIn } = useInView(0.1)

    useEffect(() => {
        ; (async () => {
            try {
                const res = await fetch('/api/top-vendors?limit=5')
                const data = await res.json()
                setVendors(data)
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        })()
    }, [])

    const slides = vendors.map(v => {
        const impressions =
            v.stats.completedSales > 100
                ? `${v.stats.completedSales}K`
                : `${v.stats.completedSales * 10}K`
        return {
            id: v.id,
            image: v.topContent?.image ?? '/assets/stock1.jfif',
            vendorUsername: v.username,
            vendorAvatar: v.avatar || '/assets/user-avatar.png',
            trustScore: v.trustScore,
            impressions,
            vendorId: v.id,
        }
    })

    const carouselSlides = slides.map(s => ({
        ...s,
        content: <VendorCard slide={s} />,
    }))

    return (
        <>
            <style>{`
        /* ── Section-level styles ──────────────────────────────── */
        @keyframes tv-up {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes tv-dot-pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50%       { transform: scale(1.8); opacity: 1; }
        }
        @keyframes tv-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }

        .tv-up   { animation: tv-up 0.65s cubic-bezier(0.16,1,0.3,1) forwards; }
        .tv-up-2 { animation: tv-up 0.65s cubic-bezier(0.16,1,0.3,1) 0.12s forwards; }

        .tv-pill {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 5px 13px; border-radius: 999px;
          border: 1.5px solid rgba(34,197,94,0.3);
          background: rgba(34,197,94,0.07);
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.13em; text-transform: uppercase;
          color: #16a34a;
        }
        .tv-pill-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #22c55e;
          animation: tv-dot-pulse 2s ease-in-out infinite;
        }

        .tv-heading-accent {
          color: #008000;
        }

        .tv-cta {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 24px; border-radius: 10px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          color: #fff; font-weight: 700; font-size: 14px;
          box-shadow: 0 4px 20px rgba(34,197,94,0.3);
          transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1),
                      box-shadow 0.2s ease;
          text-decoration: none;
        }
        .tv-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(34,197,94,0.4);
        }
        .tv-cta:active { transform: translateY(0); }
        .tv-cta svg { transition: transform 0.2s ease; }
        .tv-cta:hover svg { transform: translateX(3px); }

        /* Skeleton shimmer */
        .tv-skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% auto;
          animation: tv-shimmer 1.4s linear infinite;
          border-radius: 20px;
        }
      `}</style>

            {/* SEAMLESS SECTION - CONTINUOUS BACKGROUND FROM TopContents */}
            <section className="relative px-4 sm:px-6 lg:px-8 py-20 overflow-hidden bg-gradient-to-b from-white/40 via-green-50/20 to-neutral-50">

                {/* Subtle background texture */}
                <div
                    className="absolute inset-0 opacity-[0.02] pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(circle, #16a34a 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                    }}
                />

                {/* Soft tinted blobs - repositioned to connect with TopContents */}
                <div className="absolute top-[-200px] right-0 w-[420px] h-[420px] bg-green-100/40 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[360px] h-[360px] bg-emerald-50/60 rounded-full blur-[80px] pointer-events-none" />

                <div className="relative max-w-7xl mx-auto lg:px-4">

                    {/* ── Header ─────────────────────────────────────────── */}
                    <div
                        ref={hRef}
                        className={`mb-12 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 ${hIn ? 'tv-up' : 'opacity-0'}`}
                    >
                        <div className="space-y-3">
                            <span className="tv-pill">
                                <span className="tv-pill-dot" />
                                Leaderboard
                            </span>
                            <div className="flex items-center gap-3 mt-2">
                                <div className="w-1 h-9 bg-green-500 rounded-full" />
                                <h2 className="font-bold text-3xl sm:text-4xl tracking-tight text-gray-900">
                                    Discover{' '}
                                    <span className="tv-heading-accent">who's who</span>
                                </h2>
                            </div>
                            <p className="max-w-md leading-relaxed">
                                Connect with the <span className="text-[#228b22]">top marketers on Marketblack</span>
                            </p>
                        </div>

                        {/* Desktop CTA — top right */}
                        <div className="hidden sm:block flex-shrink-0">
                            <Link href="/circles/leaderboard" className="tv-cta">
                                View leaderboard
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    {/* ── Carousel ───────────────────────────────────────── */}
                    <div ref={bRef} className={bIn ? 'tv-up-2' : 'opacity-0'}>
                        {loading ? (
                            /* Skeleton state */
                            <div className="flex gap-4 overflow-hidden">
                                {[...Array(3)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="tv-skeleton flex-shrink-0"
                                        style={{
                                            width: '320px',
                                            aspectRatio: '3/4',
                                            animationDelay: `${i * 0.15}s`,
                                        }}
                                    />
                                ))}
                            </div>
                        ) : (
                            <CustomCarousel
                                slides={carouselSlides}
                                autoPlay={false}
                                showControls={true}
                            />
                        )}
                    </div>

                    {/* ── Mobile CTA ─────────────────────────────────────── */}
                    <div className="mt-10 flex justify-center sm:hidden">
                        <Link href="/circles/leaderboard" className="tv-cta">
                            Discover more
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                </div>
            </section>
        </>
    )
}