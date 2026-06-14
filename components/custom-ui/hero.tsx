"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUser } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import Image from "next/image";

/* ─── Network topology — tight pentagon with centre hub ─────────────────────── */
// Pentagon points at angles: -90°, -18°, 54°, 126°, 198° (top vertex first)
// Radius 0.34 of viewport, centred at (0.50, 0.50)
const _R = 0.33;
const _CX = 0.44;
const _CY = 0.50;
const _ANGLES = [-90, -18, 54, 126, 198].map((a) => (a * Math.PI) / 180);

const NODES = [
    ..._ANGLES.map((a) => ({
        cx: _CX + _R * Math.cos(a),
        cy: _CY + _R * Math.sin(a),
    })),
    { cx: _CX, cy: _CY }, // 5 — centre hub
];

const EDGES: [number, number][] = [
    // Pentagon perimeter
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 0],
    // Pentagon inner star diagonals (gives the solid star-polygon feel)
    [0, 2], [1, 3], [2, 4], [3, 0], [4, 1],
    // Centre spokes
    [5, 0], [5, 1], [5, 2], [5, 3], [5, 4],
];

// Types
interface VendorStats {
    totalRevenue: number;
    completedSales: number;
    totalUpsells: number;
    totalResells: number;
    contentCount: number;
    points: number;
}

interface Vendor {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
    isVerifiedSeller: boolean | null;
    stats: VendorStats;
}

// Utilities
const formatNaira = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);

// HeroSection
const HeroSection = () => {
    const { isSignedIn } = useUser();
    const [topVendors, setTopVendors] = useState<Vendor[]>([]);
    const [isLoadingVendors, setIsLoadingVendors] = useState(true);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        (async () => {
            try {
                const res = await fetch("/api/top-vendors?limit=6");
                if (res.ok) setTopVendors(await res.json());
            } catch (e) {
                console.error("top-vendors fetch:", e);
            } finally {
                setIsLoadingVendors(false);
            }
        })();
    }, []);

    /* SVG viewport */
    const W = 500;
    const H = 500;
    const NODE_PX = NODES.map((n) => ({ x: n.cx * W, y: n.cy * H }));

    return (
        <>
            {/* ── Global CSS animations (injected once, tiny footprint) ── */}
            <style>{`
        /* ── Keyframes ───────────────────────────────────────── */
        @keyframes mb-fade-up {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes mb-dash {
          to { stroke-dashoffset: 0; }
        }
        @keyframes mb-pulse-ring {
          0%   { transform: scale(1);   opacity: 0.7; }
          70%  { transform: scale(1.9); opacity: 0; }
          100% { transform: scale(1.9); opacity: 0; }
        }
        @keyframes mb-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
        @keyframes mb-dot-travel {
          0%   { offset-distance: 0%;   opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { offset-distance: 100%; opacity: 0; }
        }
        @keyframes mb-glow-in {
          from { opacity: 0; r: 4; }
          to   { opacity: 1; r: 7; }
        }
        @keyframes mb-word-in {
          from { opacity: 0; transform: translateY(16px) skewY(2deg); }
          to   { opacity: 1; transform: translateY(0) skewY(0deg); }
        }
        @keyframes mb-scanline {
          0%   { background-position: 0 0; }
          100% { background-position: 0 100vh; }
        }
        @keyframes mb-orbit {
          from { transform: rotate(0deg)   translateX(38px) rotate(0deg); }
          to   { transform: rotate(360deg) translateX(38px) rotate(-360deg); }
        }
        @keyframes mb-counter {
          from { opacity: 0; transform: scale(0.8); }
          to   { opacity: 1; transform: scale(1); }
        }

        /* ── Text stagger ────────────────────────────────────── */
        .mb-word {
          display: inline-block;
          opacity: 0;
          animation: mb-word-in 0.55s cubic-bezier(0.16,1,0.3,1) forwards;
        }

        /* ── Network lines ───────────────────────────────────── */
        .mb-edge {
          fill: none;
          stroke: #22c55e;
          stroke-width: 1.5;
          stroke-linecap: round;
          opacity: 0.35;
          stroke-dasharray: var(--len);
          stroke-dashoffset: var(--len);
          animation: mb-dash 0.9s ease forwards;
          animation-delay: var(--d);
        }

        /* ── Travelling dots ─────────────────────────────────── */
        .mb-travel-dot {
          r: 3.5;
          fill: #4ade80;
          offset-rotate: 0deg;
          animation: mb-dot-travel var(--dur) linear infinite;
          animation-delay: var(--delay);
        }

        /* ── Node rings ──────────────────────────────────────── */
        .mb-ring {
          fill: none;
          stroke: #22c55e;
          stroke-width: 1.5;
          transform-origin: center;
          animation: mb-pulse-ring 2.8s ease-out infinite;
          animation-delay: var(--d);
        }

        /* ── Node cards ──────────────────────────────────────── */
        .mb-node-card {
          position: absolute;
          transform: translate(-50%, -50%);
          animation: mb-fade-up 0.6s ease forwards, mb-float 4s ease-in-out infinite;
          animation-delay: var(--d), calc(var(--d) + 0.6s);
          opacity: 0;
        }
        .mb-node-card:hover { z-index: 60 !important; }
        .mb-node-card:hover .mb-tooltip { opacity: 1; pointer-events: auto; }

        /* ── Node avatar ring ────────────────────────────────── */
        .mb-avatar-ring {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          border: 2.5px solid #22c55e;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: border-color 0.2s, transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
          cursor: pointer;
        }
        .mb-node-card:hover .mb-avatar-ring {
          border-color: #4ade80;
          transform: scale(1.12);
        }

        /* ── Tooltip ─────────────────────────────────────────── */
        .mb-tooltip {
          position: absolute;
          bottom: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%);
          opacity: 0;
          transition: opacity 0.18s ease;
          background: rgba(0,0,0,0.92);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(34,197,94,0.25);
          border-radius: 10px;
          padding: 8px 12px;
          white-space: nowrap;
          color: #fff;
          font-size: 11.5px;
          line-height: 1.5;
          pointer-events: none;
          z-index: 70;
        }
        .mb-tooltip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 5px solid transparent;
          border-top-color: rgba(34,197,94,0.25);
        }

        /* ── CTA buttons ─────────────────────────────────────── */
        .mb-btn {
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .mb-btn:hover  { transform: translateY(-2px); }
        .mb-btn:active { transform: translateY(0); }

        /* ── Centre hub orbit dot ────────────────────────────── */
        .mb-orbit-dot {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
          animation: mb-orbit 3.2s linear infinite;
          transform-origin: 0 0;
        }

        /* ── Tagline shimmer ─────────────────────────────────── */
        .mb-tagline {
          background: linear-gradient(90deg,#4ade80 0%,#86efac 50%,#4ade80 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: mb-scanline 3s linear infinite;
        }
      `}</style>

            <section className="relative min-h-[65dvh] pt-6 pb-10 w-full flex items-center justify-center overflow-hidden bg-background text-foreground">

                {/* ── Background ───────────────────────────────────────────── */}
                <div className="absolute inset-0 z-0">
                    <img
                        fetchPriority="high"
                        src="/assets/marketing/hero.png"
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/55 to-black/40" />
                    {/* subtle grid overlay */}
                    <div
                        className="absolute inset-0 opacity-[0.04]"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(255,255,255,0.8) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.8) 1px,transparent 1px)",
                            backgroundSize: "48px 48px",
                        }}
                    />
                </div>

                {/* ── Content ──────────────────────────────────────────────── */}
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 items-center w-full max-w-7xl px-4 375:px-6 sm:px-12 lg:px-20 xl:px-28 gap-12 lg:gap-0">

                    {/* ── Left: copy ───────────────────────────────────────── */}
                    <div className="text-left max-w-xl lg:translate-y-[-10px]">

                        {/* eyebrow */}
                        <div
                            className="inline-flex items-center gap-2 mb-5 px-3 py-1.5 rounded-full border border-green-500/30 bg-green-500/10"
                            style={{ animation: "mb-fade-up 0.5s ease forwards", opacity: 0 }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                            <span className="text-green-400 text-xs font-medium tracking-widest uppercase">
                                Social Commerce Engine
                            </span>
                        </div>

                        {/* headline — word-by-word stagger */}
                        <h1 className="text-[2.6rem] sm:text-5xl lg:text-[2.8rem] leading-[1.1] font-bold text-white mb-5 overflow-hidden">
                            {["Sell", " Faster.", "Earn", " More."].map((w, i) => (
                                <span
                                    key={i}
                                    className={cn("mb-word mr-2", w === " Faster." ? "text-green-400" : w === " More." ? "text-[#13c71f]" : "")}
                                    style={{ animationDelay: `${0.1 + i * 0.1}s` }}
                                >
                                    {w}{" "}
                                </span>
                            ))}
                            <br />
                            {["Shop", " Better."].map((w, i) => (
                                <span
                                    key={i}
                                    className={cn("mb-word text-white/90 mr-2 ", w === "Shop" ? "text-green-400" : "")}
                                    style={{ animationDelay: `${0.5 + i * 0.1}s` }}
                                >
                                    {w}{" "}
                                </span>
                            ))}
                        </h1>

                        <p
                            className="text-sm sm:text-[0.9rem] text-[#dde4e1] mb-8 leading-relaxed max-w-sm"
                            style={{
                                animation: "mb-fade-up 0.6s ease 0.75s forwards",
                                opacity: 0,
                            }}
                        >
                            <strong className="text-green-400">MarketBlack</strong> connects vendors,
                            motivated promoters and active shoppers to drive real purchases.
                            Fast, transparent, built for everyone.
                        </p>

                        {/* CTAs */}
                        <div
                            className="flex gap-3 flex-wrap xs:flex-nowrap"
                            style={{
                                animation: "mb-fade-up 0.6s ease 0.9s forwards",
                                opacity: 0,
                            }}
                        >
                            <Link href={isSignedIn ? "/circles" : `/auth?mode=signup&next=${encodeURIComponent('/')}`} className="mb-btn w-full">
                                <Button
                                    size="lg"
                                    className="rounded-lg bg-white text-black hover:bg-gray-100 font-semibold min-w-[130px] shadow-[0_0_20px_rgba(255,255,255,0.15)] w-full"
                                >
                                    {isSignedIn ? "Circles" : "Login"}
                                </Button>
                            </Link>
                            <Link href={isSignedIn ? "/dashboard" : "/contact-us"} className="mb-btn w-full">
                                <Button
                                    size="lg"
                                    className="rounded-lg bg-green-500 text-white hover:bg-green-600 font-semibold shadow-[0_0_24px_rgba(34,197,94,0.4)] w-full"
                                >
                                    {isSignedIn ? "Dashboard" : "Contact us"}
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* ── Right: network ───────────────────────────────────── */}
                    {isClient && (
                        <div
                            className="hidden lg:block relative w-full max-w-[500px] ml-auto lg:translate-y-[-18px]"
                            style={{ aspectRatio: "1/1" }}
                        >
                            {/* SVG for edges + dot animation paths */}
                            <svg
                                viewBox={`0 0 ${W} ${H}`}
                                className="absolute inset-0 w-full h-full"
                                aria-hidden="true"
                            >
                                <defs>
                                    {/* glow filter */}
                                    <filter id="mb-glow" x="-50%" y="-50%" width="200%" height="200%">
                                        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                                        <feMerge>
                                            <feMergeNode in="blur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                </defs>

                                {/* Edge lines */}
                                {EDGES.map(([a, b], i) => {
                                    const p1 = NODE_PX[a];
                                    const p2 = NODE_PX[b];
                                    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                                    return (
                                        <line
                                            key={i}
                                            x1={p1.x} y1={p1.y}
                                            x2={p2.x} y2={p2.y}
                                            className="mb-edge"
                                            style={{ "--len": len, "--d": `${0.2 + i * 0.07}s` } as React.CSSProperties}
                                            filter="url(#mb-glow)"
                                        />
                                    );
                                })}

                                {/* Travelling dots along each edge */}
                                {EDGES.map(([a, b], i) => {
                                    const p1 = NODE_PX[a];
                                    const p2 = NODE_PX[b];
                                    const pathId = `mb-path-${i}`;
                                    const dur = `${2.8 + (i % 4) * 0.6}s`;
                                    const delay = `${(i * 0.55) % 3}s`;
                                    return (
                                        <g key={`dot-${i}`}>
                                            <path
                                                id={pathId}
                                                d={`M${p1.x} ${p1.y} L${p2.x} ${p2.y}`}
                                                fill="none"
                                                stroke="none"
                                            />
                                            <circle
                                                r="3.5"
                                                fill="#4ade80"
                                                filter="url(#mb-glow)"
                                                style={{
                                                    offsetPath: `path('M${p1.x} ${p1.y} L${p2.x} ${p2.y}')`,
                                                    offsetRotate: "0deg",
                                                    animation: `mb-dot-travel ${dur} linear infinite`,
                                                    animationDelay: delay,
                                                } as React.CSSProperties}
                                            />
                                        </g>
                                    );
                                })}

                                {/* Pulse rings — pentagon nodes only */}
                                {NODE_PX.slice(0, 5).map((n, i) => (
                                    <circle
                                        key={`ring-${i}`}
                                        cx={n.x} cy={n.y} r="26"
                                        className="mb-ring"
                                        style={{ "--d": `${i * 0.55}s` } as React.CSSProperties}
                                    />
                                ))}
                            </svg>

                            {/* ── Node cards (HTML for avatar + tooltip) ────── */}
                            {NODE_PX.map((n, i) => {
                                const vendor = topVendors[i];
                                const isCenter = i === 5;

                                return (
                                    <div
                                        key={i}
                                        className="mb-node-card cursor-pointer!"
                                        style={{
                                            left: `calc(${(n.x / W) * 100}% - 5%)`,
                                            top: `${(n.y / H) * 100}%`,
                                            zIndex: isCenter ? 30 : 20,
                                            "--d": `${0.6 + i * 0.12}s`,
                                        } as React.CSSProperties}
                                    >
                                        <Link
                                            href={vendor ? `/profile/${vendor.username}` : "#"}
                                            className={cn(!vendor && "pointer-events-none")}
                                        >
                                            <div
                                                className={cn(
                                                    "mb-avatar-ring",
                                                    isCenter && "w-[82px] h-[82px] border-green-400 shadow-[0_0_32px_rgba(34,197,94,0.55)]"
                                                )}
                                            >
                                                {/* orbit dot on centre node */}
                                                {isCenter && (
                                                    <span
                                                        className="mb-orbit-dot"
                                                        style={{ animationDelay: "0s" }}
                                                    />
                                                )}

                                                {isLoadingVendors ? (
                                                    <div className="w-9 h-9 rounded-full bg-white/10 animate-pulse" />
                                                ) : (
                                                    <Image
                                                        src={vendor?.avatar || "/assets/user-avatar.png"}
                                                        alt={vendor?.username || "User"}
                                                        width={48}
                                                        height={48}
                                                        priority={i === 5}
                                                        className="w-10 h-10 rounded-full object-cover cursor-pointer"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "/assets/user-avatar.png";
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        </Link>

                                        {/* Tooltip */}
                                        {vendor && !isLoadingVendors && (
                                            <div className="mb-tooltip z-[99999] relative">
                                                <div className="flex items-center gap-1.5 mb-1">
                                                    <span className="font-semibold text-white">@{vendor.username}</span>
                                                    {vendor.isVerifiedSeller && (
                                                        <svg width="12" height="12" viewBox="0 0 20 20" fill="#4ade80">
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                    )}
                                                </div>
                                                <div className="space-y-0.5 text-[10.5px]">
                                                    {vendor.stats.totalRevenue > 0 ? (
                                                        <div className="text-green-400 font-semibold">
                                                            {formatNaira(vendor.stats.totalRevenue)}
                                                        </div>
                                                    ) : (
                                                        <div className="text-yellow-400 font-semibold">Building presence</div>
                                                    )}
                                                    <div className="flex gap-2 text-gray-400">
                                                        {vendor.stats.completedSales > 0 && (
                                                            <span>{vendor.stats.completedSales} sales</span>
                                                        )}
                                                        {vendor.stats.totalResells > 0 && (
                                                            <span>{vendor.stats.totalResells} resells</span>
                                                        )}
                                                    </div>
                                                    {vendor.stats.contentCount > 0 && (
                                                        <div className="text-gray-500">
                                                            {vendor.stats.contentCount} products
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Tagline */}
                            <p
                                className="mb-tagline absolute bottom-2 left-0 right-0 text-center text-xs tracking-[0.2em] uppercase font-medium"
                                style={{
                                    animation: "mb-fade-up 0.6s ease 1.3s forwards",
                                    opacity: 0,
                                }}
                            >
                                Connecting the world, one user at a time
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
};

export default HeroSection;