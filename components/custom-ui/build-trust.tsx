'use client'

import React, { useRef, useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

/* ─── Data ──────────────────────────────────────────────────────────────────── */
const earnTrustAttr = [
  { label: 'Product pages' },
  { label: 'Creator profiles' },
  { label: 'Circle feeds' },
]

const stats = [
  { title: 'Vendors empowered', value: '2,000+', desc: 'Circles launched in our first 6 months' },
  { title: 'Promoters activated', value: '10,000+', desc: 'earning commissions by reselling and upselling' },
  { title: 'Buy-ready shoppers', value: '500K+', desc: 'engaging with trusted sellers and creators' },
]

/* ─── Hook ──────────────────────────────────────────────────────────────────── */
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

/* ═══════════════════════════════════════════════════════════════════════════════
   BuildTrust
═══════════════════════════════════════════════════════════════════════════════ */
const BuildTrust = () => {
  const { ref: leftRef, inView: leftIn } = useInView(0.15)
  const { ref: rightRef, inView: rightIn } = useInView(0.15)
  const { ref: statsRef, inView: statsIn } = useInView(0.2)

  return (
    <>
      <style>{`
        /* ── Simple, once-only animations ─────────────────────── */
        @keyframes fade-in-left {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Animated states (no loops) ───────────────────────── */
        .bt-left-in  { animation: fade-in-left 0.6s ease-out forwards; }
        .bt-right-in { animation: fade-in-right 0.6s ease-out forwards; }
        .bt-stat-in  { animation: slide-up 0.5s ease-out forwards; }

        /* ── Eyebrow pill (static) ──────────────────────────── */
        .bt-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 13px;
          border-radius: 999px;
          border: 1px solid rgba(34,197,94,0.28);
          background: rgba(34,197,94,0.07);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4ade80;
        }

        /* ── Heading gradient ──────────────────────────────────── */
        .bt-heading-grad {
          background: linear-gradient(135deg, #ffffff 0%, #d1fae5 50%, #4ade80 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Attribute chips (clean hover) ──────────────────────── */
        .bt-chip {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(15,22,15,0.7);
          border: 1px solid rgba(34,197,94,0.15);
          backdrop-filter: blur(8px);
          transition: border-color 0.2s ease, transform 0.2s ease, background-color 0.2s ease;
          opacity: 0;
        }
        .bt-chip.visible {
          opacity: 1;
          animation: scale-in 0.5s ease-out forwards;
        }
        .bt-chip:hover {
          border-color: rgba(34,197,94,0.35);
          background: rgba(15,22,15,0.9);
          transform: translateY(-2px);
        }

        /* ── Image card ────────────────────────────────────────── */
        .bt-img-card {
          position: relative;
          border-radius: 22px;
          overflow: hidden;
          border: 1px solid rgba(34,197,94,0.12);
          transition: border-color 0.3s ease;
        }
        .bt-img-card:hover {
          border-color: rgba(34,197,94,0.25);
        }
        .bt-img-card::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 22px;
          box-shadow: inset 0 0 0 1px rgba(34,197,94,0.08);
          pointer-events: none;
          z-index: 5;
        }

        /* ── Corner accents ────────────────────────────────────── */
        .bt-corner {
          position: absolute;
          width: 36px; height: 36px;
          border-color: #22c55e;
          border-style: solid;
          opacity: 0.55;
          z-index: 6;
        }
        .bt-corner-tl { top: 14px; left: 14px; border-width: 2px 0 0 2px; border-radius: 4px 0 0 0; }
        .bt-corner-br { bottom: 14px; right: 14px; border-width: 0 2px 2px 0; border-radius: 0 0 4px 0; }

        /* ── Divider bar (static) ──────────────────────────────── */
        .bt-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(34,197,94,0.4), rgba(34,197,94,0.1), transparent);
        }

        /* ── Stat blocks (clean hover) ──────────────────────────── */
        .bt-stat {
          opacity: 0;
          padding: 14px 16px;
          border-radius: 12px;
          background: rgba(0,0,0,0.55);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.06);
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .bt-stat:hover { 
          border-color: rgba(34,197,94,0.25);
          background: rgba(0,0,0,0.65);
        }
        .bt-stat.visible {
          opacity: 1;
        }
        .bt-stat-value {
          width: fit-content;
          font-size: 1.4rem;
          font-weight: 800;
          line-height: 1;
          background: linear-gradient(135deg, #4ade80, #22c55e);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Conclusion text (static) ──────────────────────────── */
        .bt-conclusion {
          font-weight: 600;
        }
      `}</style>

      {/* ── Gradient wrapper from green to white ───────────────── */}
      <div
        className="relative bg-gradient-to-b from-[#475947] via-[#0a1f0a] to-[#374234] overflow-hidden"
        style={{
          backgroundImage: `
            linear-gradient(180deg, 
              #080c08 0%, 
              #0f1f0f 25%, 
              #1a2d1a 50%, 
              #536258 85%, 
              #8e897c 100%)
          `
        }}
      >
        <section className="relative py-16 md:py-40 md:pb-32 overflow-hidden px-3 xs:px-6 500:px-8">

          {/* ── Subtle accent blobs (static) ─────────────────────── */}
          <div
            className="absolute w-[480px] h-[480px] bg-green-900/12 top-[-80px] left-[-120px] rounded-full blur-[80px] pointer-events-none"
          />
          <div
            className="absolute w-[360px] h-[360px] bg-[#04250b] bottom-[60px] right-[-80px] rounded-full blur-[80px] pointer-events-none"
          />

          {/* dot grid */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: 'radial-gradient(circle, #22c55e 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative max-w-7xl mx-auto md:pl-6">

            <div className="grid md:grid-cols-2 gap-14 items-center">

              {/* ── Left: copy ───────────────────────────────────── */}
              <div
                ref={leftRef}
                className={cn("space-y-7 375:px-3", leftIn ? "bt-left-in" : "opacity-0")}
              >
                {/* Eyebrow */}
                <div className="space-y-3">
                  <span className="bt-pill">
                    Trust & Credibility
                  </span>
                  <h2 className="text-3xl sm:text-[2.4rem] font-black leading-[1.1] tracking-tight mt-3">
                    <span className="text-white">Build trust to </span>
                    <span className="bt-heading-grad">earn more</span>
                  </h2>
                </div>

                <p className="text-gray-400 text-[0.95rem] leading-relaxed max-w-lg">
                  Trusted reviews, rigorous verification, and vendor rankings create a secure
                  marketplace you can trade in with confidence. Customer reviews appear across:
                </p>

                {/* Attribute chips */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {earnTrustAttr.map((item, i) => (
                    <div
                      key={item.label}
                      className={cn('bt-chip', leftIn && 'visible')}
                      style={{ animationDelay: `${0.1 + i * 0.08}s` }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
                      <span className="text-sm font-semibold text-gray-100">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="bt-divider" />

                <p className="text-sm leading-relaxed">
                  <span className="bt-conclusion text-[#fafad2]">
                    The most trusted content earns the most attention — and income.
                  </span>
                </p>
              </div>

              {/* ── Right: image card ─────────────────────────────── */}
              <div
                ref={rightRef}
                className={cn("bt-img-card h-[480px] md:h-[520px]", rightIn ? "bt-right-in" : "opacity-0")}
              >
                <Image
                  src="/assets/marketing/build-trust.png"
                  alt="Vendor crafting leather goods"
                  fill
                  className="object-cover"
                />

                {/* Layered scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 z-[2]" />
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/10 to-transparent z-[2]" />

                {/* Corner accents */}
                <div className="bt-corner bt-corner-tl" />
                <div className="bt-corner bt-corner-br" />

                {/* Top caption */}
                <div className="absolute top-0 left-0 right-0 p-6 z-[4]">
                  <p className="text-white font-bold text-lg sm:text-xl leading-snug max-w-[75%]">
                    There&apos;s no better place to grow your Circle
                  </p>
                </div>

                {/* Stats bar */}
                <div
                  ref={statsRef}
                  className="absolute bottom-0 left-0 right-0 z-[4] p-5 grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                  {stats.map((stat, i) => (
                    <div
                      key={stat.title}
                      className={cn('bt-stat w-fit relative', statsIn && 'visible')}
                      style={{ animationDelay: `${i * 0.1}s` }}
                    >
                      <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-1">
                        {stat.title}
                      </p>
                      <p className="bt-stat-value">{stat.value}</p>
                      <p className="text-gray-400 text-[11px] mt-1.5 leading-snug">{stat.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export default BuildTrust