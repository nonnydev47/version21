'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FaHeart, FaComment, FaEye } from 'react-icons/fa'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import CustomCarousel from './custom-carousel'
import { BiComment } from 'react-icons/bi'

type TopContent = {
    id: string
    title: string
    description: string
    imageLinks: string[]
    createdAt: string
    user: {
        username: string | null
        profilePicture: string | null
    }
    stats: {
        likes: number
        comments: number
        interactions: number
        views: number
    }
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

const formatStat = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
}

const ContentCard = ({ slide }: { slide: any }) => {
    const router = useRouter()

    return (
        <div className="tc-card">
            <div className="tc-topline" />

            <div className="tc-img-wrap">
                <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    className="tc-img object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-[1]" />
                <div className="tc-tint" />

                <div className="absolute bottom-3 left-3 right-3 z-[3] flex items-center justify-between">
                    <Avatar
                        className="w-8 h-8 ring-2 ring-white/30 border border-white/20 cursor-pointer"
                        onClick={() => router.push(`/circles/profile/${slide.username || 'guest'}`)}
                    >
                        <AvatarImage src={slide.userAvatar || undefined} />
                        <AvatarFallback className="text-[10px] font-bold bg-gradient-to-br from-green-400 to-emerald-500 text-white">
                            {slide.username?.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-[10px] text-gray-300 font-medium bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
                        {slide.timeAgo}
                    </span>
                </div>

                <div className="tc-sweep" />
            </div>

            <div className="tc-body bg-[#191918]!">
                <button
                    className="text-[11px] text-green-400 font-semibold tracking-wide mb-2 hover:text-green-300 transition-colors text-left"
                    onClick={() => router.push(`/circles/profile/${slide.username || 'guest'}`)}
                >
                    @{slide.username ?? 'creator'}
                </button>

                <Link
                    href="/circles"
                    className="tc-title block text-base font-extrabold text-white leading-snug mb-2 hover:text-green-300 transition-colors duration-200 line-clamp-2"
                >
                    {slide.title}
                </Link>

                <p className="text-gray-400 text-[13px] leading-relaxed line-clamp-2 mb-4">
                    {slide.description}
                </p>

                <div className="h-px bg-gradient-to-r from-green-500/15 via-white/5 to-transparent mb-4" />

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="tc-stat">
                            <FaHeart className="text-rose-400 w-4 h-4" />
                            {formatStat(slide.likes)}
                        </span>
                        <span className="tc-stat">
                            <BiComment className="text-sky-400 w-4 h-4" />
                            {formatStat(slide.comments)}
                        </span>
                        <span className="tc-stat">
                            <FaEye className="text-green-400 w-4 h-4" />
                            {formatStat(slide.interactions)}
                        </span>
                    </div>

                    <Link href="/circles/content" className="tc-arrow-btn" aria-label="View content">
                        <ArrowRight className="w-3.5 h-3.5 text-white" />
                    </Link>
                </div>
            </div>

            <span className="tc-watermark">{slide.watermark}</span>
        </div>
    )
}

const SkeletonCard = ({ i }: { i: number }) => (
    <div
        className="rounded-2xl overflow-hidden border border-white/5"
        style={{ animationDelay: `${i * 0.1}s` }}
    >
        <div className="tc-skeleton h-52 w-full" />
        <div className="p-5 bg-neutral-800/40 space-y-3">
            <div className="tc-skeleton h-3 w-1/3 rounded" />
            <div className="tc-skeleton h-4 w-full rounded" />
            <div className="tc-skeleton h-4 w-3/4 rounded" />
            <div className="tc-skeleton h-3 w-1/2 rounded mt-4" />
        </div>
    </div>
)

export const TopContents = () => {
    const [contents, setContents] = useState<TopContent[]>([])
    const [loading, setLoading] = useState(true)
    const { ref: hRef, inView: hIn } = useInView(0.2)
    const { ref: bRef, inView: bIn } = useInView(0.1)

    useEffect(() => {
        ; (async () => {
            try {
                const res = await fetch('/api/top-contents?limit=6')
                const data = await res.json()
                setContents(data)
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        })()
    }, [])

    const slides = contents.map((c, idx) => ({
        id: c.id,
        image: c.imageLinks[0] || '/og-image.png',
        title: c.title,
        description: c.description,
        username: c.user.username,
        userAvatar: c.user.profilePicture,
        timeAgo: timeAgo(c.createdAt),
        likes: c.stats.likes,
        comments: c.stats.comments,
        interactions: c.stats.interactions,
        watermark: `0${idx + 1}`,
    }))

    const carouselSlides = slides.map(s => ({
        ...s,
        content: <ContentCard slide={s} />,
    }))

    return (
        <>
            <style>{`
        @keyframes tc-up {
          from { opacity: 0; transform: translateY(32px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
        @keyframes tc-header-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes tc-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes tc-dot-pulse {
          0%,100% { transform: scale(1);   opacity: 0.5; }
          50%      { transform: scale(1.8); opacity: 1; }
        }

        .tc-up   { animation: tc-up 0.65s cubic-bezier(0.16,1,0.3,1) forwards; }
        .tc-up-2 { animation: tc-up 0.65s cubic-bezier(0.16,1,0.3,1) 0.12s forwards; }

        .tc-pill {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 5px 13px; border-radius: 999px;
          border: 1.5px solid rgba(34,197,94,0.28);
          background: rgba(34,197,94,0.07);
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.13em; text-transform: uppercase;
          color: #4ade80;
        }
        .tc-pill-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #22c55e;
          animation: tc-dot-pulse 2s ease-in-out infinite;
        }

        .tc-accent {
          color: #008000;
        }

        .tc-card {
          position: relative;
          border-radius: 20px; overflow: hidden;
          background: rgba(13,18,13,0.75);
          border: 1px solid rgba(255,255,255,0.06);
          backdrop-filter: blur(10px);
          transition:
            transform    0.35s cubic-bezier(0.34,1.56,0.64,1),
            border-color 0.3s ease,
            box-shadow   0.3s ease;
          flex-shrink: 0;
          width: 320px;
        }
        .tc-card:hover {
          transform: translateY(-7px);
          border-color: rgba(34,197,94,0.28);
          box-shadow: 0 24px 56px rgba(0,0,0,0.4), 0 0 0 1px rgba(34,197,94,0.1);
        }

        .tc-topline {
          position: absolute; top: 0; left: 0; right: 0; height: 2px; z-index: 10;
          background: linear-gradient(90deg,#22c55e,#4ade80);
          transform: scaleX(0); transform-origin: left;
          transition: transform 0.4s cubic-bezier(0.16,1,0.3,1);
        }
        .tc-card:hover .tc-topline { transform: scaleX(1); }

        .tc-img-wrap {
          position: relative; width: 100%; height: 220px; overflow: hidden;
        }
        .tc-img {
          transition: transform 0.65s cubic-bezier(0.23,1,0.32,1);
        }
        .tc-card:hover .tc-img { transform: scale(1.06); }

        .tc-tint {
          position: absolute; inset: 0;
          background: linear-gradient(135deg,rgba(34,197,94,0.12),transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 2; pointer-events: none;
        }
        .tc-card:hover .tc-tint { opacity: 1; }

        .tc-sweep {
          position: absolute; inset: 0;
          background: linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.12) 50%,transparent 60%);
          transform: translateX(-100%);
          pointer-events: none; z-index: 4;
        }
        .tc-card:hover .tc-sweep {
          transform: translateX(100%);
          transition: transform 0.8s ease;
        }

        .tc-body { padding: 18px 20px 20px; position: relative; }
        .tc-title { transition: color 0.2s ease; }

        .tc-watermark {
          position: absolute; top: 14px; right: 18px;
          font-size: 4rem; font-weight: 900; line-height: 1;
          color: rgba(255,255,255,0.03);
          user-select: none; pointer-events: none;
          transition: color 0.3s ease;
        }
        .tc-card:hover .tc-watermark { color: rgba(34,197,94,0.06); }

        .tc-stat {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 12px; font-weight: 600; color: #6b7280;
          transition: color 0.2s ease;
        }
        .tc-card:hover .tc-stat { color: #9ca3af; }

        .tc-arrow-btn {
          width: 28px; height: 28px; border-radius: 50%;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 8px rgba(34,197,94,0.3);
          transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
          flex-shrink: 0;
        }
        .tc-card:hover .tc-arrow-btn { transform: scale(1.1) translateX(2px); }

        .tc-cta {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 28px; border-radius: 10px;
          background: linear-gradient(135deg,#22c55e,#16a34a);
          color: #fff; font-weight: 700; font-size: 14px;
          box-shadow: 0 4px 20px rgba(34,197,94,0.3);
          transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease;
          text-decoration: none;
        }
        .tc-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(34,197,94,0.45);
        }
        .tc-cta svg { transition: transform 0.2s ease; }
        .tc-cta:hover svg { transform: translateX(3px); }

        .tc-skeleton {
          background: linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);
          background-size: 200% auto;
          animation: tc-shimmer 1.4s linear infinite;
          border-radius: 20px;
        }

        .tc-header-in { animation: tc-header-up 0.65s cubic-bezier(0.16,1,0.3,1) forwards; }
      `}</style>

            {/* SEAMLESS SECTION - NO BACKGROUND, NO PADDING ON SIDES */}
            <section className="relative px-4 375:px-6 sm:px-8 py-14 overflow-hidden">

                <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle,#22c55e 1px,transparent 1px)',
                        backgroundSize: '32px 32px',
                    }}
                />

                <div className="absolute left-[-250px] top-1/3 w-[550px] h-[550px] bg-green-400/10 rounded-full blur-[120px]" />

                <div className="absolute right-[-250px] bottom-1/2 w-[550px] h-[550px] bg-emerald-400/10 rounded-full blur-[120px]" />

                <div className="relative max-w-7xl mx-auto lg:px-4">

                    {/* SIMPLIFIED HEADER - NO CARD STYLING */}
                    <div
                        ref={hRef}
                        className={cn(
                            "relative mb-16",
                            hIn ? "tc-up" : "opacity-0"
                        )}
                    >
                        <div className="space-y-3">
                            <span className="tc-pill text-[#174528]!">
                                <span className="tc-pill-dot" />
                                Trending Contents
                            </span>
                            <div className="flex items-center gap-3 mt-2">
                                <div className="w-1 h-9 bg-green-500 rounded-full" />
                                <h2 className="font-bold text-3xl sm:text-4xl tracking-tight text-gray-900">
                                    Discover {' '}
                                    <span className="text-[#008000]">what's trending</span>
                                </h2>
                            </div>
                            <p className="text-gray-600 text-base pl-4 max-w-2xl leading-relaxed">
                                Explore the <span className="text-green-700">top engaged contents</span> on the MarketBlack ecosystem.
                            </p>
                        </div>
                    </div>

                    {/* CAROUSEL */}
                    <div ref={bRef} className={bIn ? 'tc-up-2' : 'opacity-0'}>
                        {loading ? (
                            <div className="flex gap-4 overflow-hidden">
                                {[...Array(3)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex-shrink-0"
                                        style={{
                                            width: '320px',
                                            aspectRatio: '3/4',
                                        }}
                                    >
                                        <SkeletonCard i={i} />
                                    </div>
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

                    <div className="mt-20 flex justify-center sm:hidden">
                        <Link href="/circles" className="tc-cta">
                            Discover more
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                </div>
            </section>
        </>
    )
}