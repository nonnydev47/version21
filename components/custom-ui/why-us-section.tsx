"use client";

import { colorSchemes, whyUsData } from "@/lib/data";
import React, { useRef, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export const WhyUsSection = () => {
  const { ref: headerRef, inView: headerIn } = useInView(0.2);
  const { ref: splitRef, inView: splitIn } = useInView(0.15);
  const { ref: cardsRef, inView: cardsIn } = useInView(0.1);

  return (
    <>
      <style>{`
        /* ── Simple, once-only animations ─────────────────────── */
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-left {
          from { opacity: 0; transform: translateX(-20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }

        /* ── No infinite animations, just static with hover ────── */
        .header-animate  { animation: fade-up 0.6s ease-out forwards; }
        .img-animate     { animation: fade-in-left 0.6s ease-out forwards; }
        .text-animate    { animation: fade-in-right 0.6s ease-out 0.1s forwards; }
        .card-animate    { animation: scale-in 0.5s ease-out forwards; }

        /* ── Eyebrow pill (static) ────────────────────────────── */
        .wu-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid rgba(34,197,94,0.3);
          background: rgba(34,197,94,0.08);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4ade80;
        }

        /* ── Section heading gradient ──────────────────────────── */
        .wu-heading-gradient {
          background: linear-gradient(135deg, #ffffff 0%, #d1fae5 50%, #4ade80 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Divider line ──────────────────────────────────────── */
        .wu-divider {
          height: 2px;
          background: linear-gradient(90deg, #22c55e, #4ade80, transparent);
        }

        /* ── Image block ───────────────────────────────────────── */
        .wu-img-wrapper {
          position: relative;
          border-radius: 24px;
          overflow: hidden;
        }
        .wu-img-wrapper::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 26px;
          background: linear-gradient(135deg, #22c55e40, transparent 60%);
          z-index: 1;
          pointer-events: none;
        }
        .wu-img-corner {
          position: absolute;
          width: 40px; height: 40px;
          border-color: #22c55e;
          border-style: solid;
          opacity: 0.7;
          z-index: 3;
        }
        .wu-img-corner-tl { top: 16px; left: 16px; border-width: 2px 0 0 2px; border-radius: 4px 0 0 0; }
        .wu-img-corner-br { bottom: 16px; right: 16px; border-width: 0 2px 2px 0; border-radius: 0 0 4px 0; }

        /* ── Floating badge (static, subtle hover) ────────────── */
        .wu-badge {
          position: absolute;
          bottom: 24px;
          left: 24px;
          z-index: 10;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          background: rgba(0,0,0,0.82);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(34,197,94,0.25);
          border-radius: 14px;
          transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .wu-badge:hover {
          transform: translateY(-4px);
          border-color: rgba(34,197,94,0.5);
        }
        .wu-badge-icon {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          display: flex; align-items: center; justify-content: center;
          font-size: 18px;
        }

        /* ── Stat numbers ──────────────────────────────────────── */
        .wu-stat-num {
          font-size: 2rem;
          font-weight: 800;
          line-height: 1;
          background: linear-gradient(135deg, #4ade80, #22c55e);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Cards (clean hover only) ──────────────────────────── */
        .wu-card {
          position: relative;
          border-radius: 20px;
          padding: 28px;
          background: rgba(15,20,15,0.6);
          border: 1px solid rgba(255,255,255,0.07);
          backdrop-filter: blur(8px);
          transition: border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
          overflow: hidden;
          cursor: default;
          opacity: 0;
        }
        .wu-card.visible {
          opacity: 1;
        }
        .wu-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 20px;
          background: var(--card-glow, rgba(34,197,94,0.06));
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .wu-card:hover {
          transform: translateY(-4px);
          border-color: rgba(34,197,94,0.3);
          box-shadow: 0 16px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(34,197,94,0.1);
        }
        .wu-card:hover::before { opacity: 1; }
        .wu-card:hover .wu-card-arrow { opacity: 1; transform: translateX(0); }

        /* ── Card icon ────────────────────────────────────────── */
        .wu-card-icon-wrap {
          width: 52px; height: 52px;
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
          transition: transform 0.25s ease;
        }
        .wu-card:hover .wu-card-icon-wrap { transform: scale(1.1); }

        /* ── Card arrow ────────────────────────────────────────── */
        .wu-card-arrow {
          opacity: 0.6;
          transform: translateX(-4px);
          transition: opacity 0.25s ease, transform 0.25s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #4ade80;
          margin-top: 16px;
        }

        /* ── Top accent line ───────────────────────────────────── */
        .wu-card-topline {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: var(--card-line, linear-gradient(90deg,#22c55e,#4ade80));
          border-radius: 2px 2px 0 0;
        }

        /* ── Background (static, no animation) ─────────────────── */
        .wu-bg-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }
      `}</style>

      <section className="relative z-20 py-24 overflow-hidden bg-[#080c08]">

        {/* ── Background (static) ──────────────────────────────── */}
        <div className="wu-bg-blob w-[500px] h-[500px] bg-green-900/20 top-[-100px] right-[-150px]" />
        <div className="wu-bg-blob w-[500px] h-[500px] bg-green-900/20 bottom-[-100px] right-[-150px]" />
        <div className="wu-bg-blob w-[400px] h-[50%] bg-emerald-900/15 bottom-[100px] left-[-100px]" />
        {/* dot grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle, #22c55e 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10 md:px-14 lg:px-18 space-y-20">

          {/* ── Header ─────────────────────────────────────────────── */}
          <div
            ref={headerRef}
            className={cn("text-center space-y-5", headerIn ? "header-animate" : "opacity-0")}
          >
            <div className="flex justify-center mb-4">
              <span className="wu-pill">Why MarketBlack</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-black leading-tight tracking-tight">
              <span className="text-white">Why Choose </span>
              <span className="wu-heading-gradient">Circles</span>
              <span className="text-white">?</span>
            </h2>

            <p className="mt-4 text-gray-400 max-w-md mx-auto text-base leading-relaxed">
              A social-commerce engine that turns every connection into a transaction.
            </p>

            <div className="wu-divider max-w-[120px] mx-auto mt-6" />
          </div>

          {/* ── Split layout ───────────────────────────────────────── */}
          <div ref={splitRef} className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

            {/* Image side */}
            <div
              className={cn("wu-img-wrapper h-[420px] md:h-[500px]", splitIn ? "img-animate" : "opacity-0")}
            >
              <Image
                src="/assets/marketing/growCircle.png"
                alt="Each action in Circles is a revenue opportunity"
                fill
                className="object-cover object-center"
              />
              {/* Dark scrim bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-[2]" />

              {/* Corner accents */}
              <div className="wu-img-corner wu-img-corner-tl" />
              <div className="wu-img-corner wu-img-corner-br" />

              {/* Floating badge */}
              <div className="wu-badge">
                <div className="wu-badge-icon">🔗</div>
                <div>
                  <p className="text-white text-xs font-bold leading-tight">Every share earns</p>
                  <p className="text-green-400 text-[11px] mt-0.5">Automated. Transparent. Fast.</p>
                </div>
              </div>
            </div>

            {/* Text side */}
            <div
              className={cn("space-y-7", splitIn ? "text-animate" : "opacity-0")}
            >
              {/* Kicker */}
              <div className="space-y-3">
                <p className="text-green-500 text-xs font-semibold tracking-[0.18em] uppercase">
                  The Circles advantage
                </p>
                <h3 className="text-2xl md:text-3xl font-black text-white leading-[1.15]">
                  Each Action Counts — Connect & Earn.
                </h3>
              </div>

              <p className="text-gray-400 leading-relaxed text-[0.95rem]">
                Launch products, join Circles, collaborate with promoters — every move turns attention into sales and followers into customers.
              </p>

              {/* Mini stats row */}
              <div className="flex gap-8 pt-2 text-center justify-center md:justify-start md:text-left">
                {[
                  { value: "3×", label: "Faster sales cycles" },
                  { value: "₦0", label: "Setup cost" },
                  { value: "24h", label: "First payout" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="wu-stat-num">{s.value}</div>
                    <p className="text-gray-500 text-[11px] mt-1 leading-tight">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-green-500/20 via-green-500/10 to-transparent" />

              <Link
                href="/about-us"
                className="inline-flex items-center gap-2 text-green-400 font-semibold text-sm group hover:text-green-300 transition-colors"
              >
                Learn how it works
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* ── Cards grid ─────────────────────────────────────────── */}
          <div ref={cardsRef} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyUsData.map((item, idx) => {
              const Icon = item.icon;
              const accents = [
                { line: "linear-gradient(90deg,#22c55e,#4ade80)", glow: "rgba(34,197,94,0.08)", iconBg: "rgba(34,197,94,0.12)", iconColor: "#4ade80" },
                { line: "linear-gradient(90deg,#10b981,#34d399)", glow: "rgba(16,185,129,0.08)", iconBg: "rgba(16,185,129,0.12)", iconColor: "#34d399" },
                { line: "linear-gradient(90deg,#059669,#6ee7b7)", glow: "rgba(5,150,105,0.08)", iconBg: "rgba(5,150,105,0.12)", iconColor: "#6ee7b7" },
                { line: "linear-gradient(90deg,#22c55e,#86efac)", glow: "rgba(34,197,94,0.07)", iconBg: "rgba(34,197,94,0.1)", iconColor: "#86efac" },
                { line: "linear-gradient(90deg,#16a34a,#4ade80)", glow: "rgba(22,163,74,0.08)", iconBg: "rgba(22,163,74,0.12)", iconColor: "#4ade80" },
                { line: "linear-gradient(90deg,#15803d,#34d399)", glow: "rgba(21,128,61,0.08)", iconBg: "rgba(21,128,61,0.12)", iconColor: "#34d399" },
              ];
              const a = accents[idx % accents.length];

              return (
                <div
                  key={item.label}
                  className={cn("wu-card", cardsIn && "visible card-animate")}
                  style={{
                    animationDelay: `${idx * 0.05}s`,
                    "--card-glow": a.glow,
                    "--card-line": a.line,
                  } as React.CSSProperties}
                >
                  {/* Top accent line */}
                  <div className="wu-card-topline" style={{ background: a.line }} />

                  {/* Icon */}
                  <div
                    className="wu-card-icon-wrap"
                    style={{ background: a.iconBg }}
                  >
                    <Icon
                      className="w-6 h-6"
                      style={{ color: a.iconColor }}
                    />
                  </div>

                  {/* Text */}
                  <h3 className="text-white font-bold text-lg leading-snug mb-2">
                    {item.label}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {item.sublabel}
                  </p>

                  {/* Learn more */}
                  <Link href="/about-us" className="wu-card-arrow">
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}