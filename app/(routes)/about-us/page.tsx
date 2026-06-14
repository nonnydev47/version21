"use client";

import React, { useState, useEffect, useRef, CSSProperties, ReactNode } from "react";
import Image from "next/image";
import {
    Award, Users, Grid, Box, Globe, CheckCircle,
    Sparkles, TrendingUp, Handshake,
    BarChart3, Shield, DollarSign, Lightbulb, Rocket,
    Zap, Crown, ArrowRight, Code,
    LucideIcon,
} from "lucide-react";
import { FaBoltLightning } from "react-icons/fa6";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { SupabaseClient } from "@supabase/supabase-js";

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface Feature {
    icon: LucideIcon | React.ComponentType<{ size?: number; className?: string }>;
    label: string;
    description: string;
}

interface TimelineItem {
    year: string;
    title: string;
    body: string;
    icon: LucideIcon;
    accent: string;
}

interface FounderFeature {
    icon: LucideIcon;
    title: string;
    description: string;
}

interface TeamMember {
    role: string;
    name: string;
    image?: string;
    initial: string;
    bio: string;
    expertise: string[];
    icon: LucideIcon;
    avatarBg: string;
}

interface Perk {
    icon: LucideIcon;
    title: string;
    description: string;
}

interface Stat {
    label: string;
    value: string;
}

interface FAQItem {
    q: string;
    a: string;
}

interface BlobProps {
    style: CSSProperties;
}

interface RevealProps {
    children: ReactNode;
    delay?: number;
    direction?: "up" | "down" | "left" | "right";
}

interface BadgeProps {
    children: ReactNode;
}

// ─── DATA ────────────────────────────────────────────────────────────────────

const features: Feature[] = [
    { icon: Grid, label: "Integrated Shops", description: "Create mobile-first storefronts that look great on social and convert on mobile — optimized for creators and small brands." },
    { icon: FaBoltLightning, label: "Fast Setup", description: "From zero to live in minutes: simple onboarding, quick store setup and instant affiliate link generation." },
    { icon: Users, label: "Creator Tools", description: "Shareable promo content, affiliate tracking, and creator dashboards to monetize audiences easily." },
    { icon: Globe, label: "Local-first Payments", description: "Optimized for African payments and logistics — built to reduce friction for local sellers and buyers." },
    { icon: Box, label: "Inventory & Upsells", description: "Manage products, bundles and upsells from a single dashboard — built for creators who also sell physical goods." },
    { icon: Award, label: "Affiliate Network", description: "Multi-tier referrals, overrides and transparent tracking so creators and agencies can scale together." },
];

const timeline: TimelineItem[] = [
    { year: "2023", title: "Idea & Research", body: "Validated the need among creators and micro-merchants through extensive market research and user interviews.", icon: Lightbulb, accent: "#34d399" },
    { year: "2024", title: "MVP Launch", body: "Launched our core shop and referral features to early adopters, receiving overwhelmingly positive feedback.", icon: Rocket, accent: "#6ee7b7" },
    { year: "2025", title: "Affiliate Program", body: "Introduced multi-tier affiliate system with parent/child overrides, enabling creators to scale their earnings.", icon: Users, accent: "#10b981" },
    { year: "2026", title: "Regional Scale", body: "Expanding partnerships with creators, vendors and agencies across multiple African markets.", icon: Globe, accent: "#059669" },
];

const founderFeatures: FounderFeature[] = [
    { icon: Handshake, title: "Smart Transaction System", description: "Seamless negotiations, counter-offers, and real-time deal tracking for an exceptional shopping experience" },
    { icon: BarChart3, title: "Advanced Analytics Dashboard", description: "Comprehensive insights into sales metrics, customer behavior, and product performance to drive growth" },
    { icon: Shield, title: "Vendor Trust System", description: "Dynamic ranking algorithms and verified trust scores that build credibility in the marketplace" },
    { icon: DollarSign, title: "Elite Affiliate Program", description: "Multi-tier commission structure with automated payouts and transparent performance tracking" },
];

const teamMembers: TeamMember[] = [
    { role: "CEO / Founder", name: "Mr Uzoka Ishiodu", image: "/assets/founders/uzoka.jpg", initial: "U", bio: "Visionary leader driving MarketBlack's mission to democratize social commerce across Africa", expertise: ["Strategy", "Leadership", "Growth"], icon: Award, avatarBg: "#10b981" },
    { role: "CTO / Co-Founder", name: "Mr Anyim Chimnonso", image: "/assets/founders/nonso.png", initial: "A", bio: "Technical architect building scalable infrastructure for millions of creators and vendors", expertise: ["Engineering", "Infrastructure", "Innovation"], icon: Code, avatarBg: "#6366f1" },
    { role: "CMO / Co-Founder", name: "Mr Godwin Oguoyibo", image: "/assets/founders/godwin.png", initial: "G", bio: "Marketing strategist connecting creators with audiences and driving platform adoption", expertise: ["Marketing", "Growth", "Partnerships"], icon: TrendingUp, avatarBg: "#f59e0b" },
];

const perks: Perk[] = [
    { icon: Zap, title: "Priority Onboarding", description: "Fast-track setup with dedicated support" },
    { icon: TrendingUp, title: "Exclusive Growth Sessions", description: "1-on-1 strategy calls with our team" },
    { icon: Crown, title: "Premium Features Early Access", description: "Be first to try new capabilities" },
];

const faqs: FAQItem[] = [
    { q: "What is MarketBlack?", a: "MarketBlack is an all-in-one social commerce platform for creators, influencers and small businesses to build stores, run affiliate programs and sell directly to audiences." },
    { q: "How do I earn using MarketBlack?", a: "Share your referral or affiliate link. When customers buy through your link, you earn commissions automatically. Affiliates and Affiliate Parents get higher payouts and overrides." },
    { q: "Can I use MarketBlack for physical products?", a: "Yes — MarketBlack supports physical products, digital goods, inventory and upsells. It was built with creators who sell products in mind." },
    { q: "Is there a free tier?", a: "Yes. We offer a powerful free tier to get started. Premium features roll out over time for growing teams and agencies." },
    { q: "How do payments work?", a: "We integrate with local payment rails and payment providers to ensure smooth checkout experiences for your buyers. More providers will be added based on region demand." },
];

const stats: Stat[] = [
    { label: "Creators", value: "2k+" },
    { label: "Stores", value: "1.5k+" },
    { label: "Affiliate Payouts", value: "₦120M+" },
    { label: "Markets", value: "3 countries" },
];

// ─── HOOKS ───────────────────────────────────────────────────────────────────

function useInView(threshold = 0.12): [React.RefObject<HTMLDivElement | null>, boolean] {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    obs.disconnect();
                }
            },
            { threshold }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [threshold]);

    return [ref, visible];
}

// ─── BASE COMPONENTS ─────────────────────────────────────────────────────────

function Blob({ style }: BlobProps) {
    return <div className="mb-blob" style={style} aria-hidden="true" />;
}

function Reveal({ children, delay = 0, direction = "up" }: RevealProps) {
    const [ref, visible] = useInView();

    const translateMap: Record<string, string> = {
        up: "translateY(30px)",
        down: "translateY(-20px)",
        left: "translateX(36px)",
        right: "translateX(-36px)",
    };

    const style: CSSProperties = {
        transition: `opacity 0.65s ${delay}ms cubic-bezier(.22,1,.36,1), transform 0.65s ${delay}ms cubic-bezier(.22,1,.36,1)`,
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : translateMap[direction] ?? "none",
    };

    return (
        <div ref={ref} style={style}>
            {children}
        </div>
    );
}

function MBBadge({ children }: BadgeProps) {
    return (
        <span className="mb-badge">
            <Sparkles size={13} />
            {children}
        </span>
    );
}

function IconWrap({ icon: Icon, small = false }: { icon: LucideIcon | React.ComponentType<{ size?: number; className?: string }>; small?: boolean }) {
    return (
        <div className={small ? "mb-icon-wrap mb-icon-wrap--sm" : "mb-icon-wrap"}>
            <Icon size={small ? 17 : 22} />
        </div>
    );
}

// ─── SECTIONS ────────────────────────────────────────────────────────────────

function Hero({ isSignedIn, pathname }: {
    isSignedIn: boolean,
    pathname: string,
}) {

    return (
        <section className="mb-section mb-section--hero">
            <Blob style={{ top: "-200px", left: "-220px", width: "640px", height: "540px", opacity: 0.6 }} />
            <Blob style={{ top: "15%", right: "-240px", width: "500px", height: "500px", opacity: 0.38 }} />

            <div className="mb-container mb-hero-grid">
                {/* Left */}
                <div className="mb-hero-left">
                    <Reveal direction="down" delay={0}>
                        <MBBadge>Powering African Commerce</MBBadge>
                    </Reveal>

                    <Reveal direction="down" delay={80}>
                        <h1 className="mb-hero-heading">
                            Building the Future of{" "}
                            <span className="mb-gradient-text">Social Commerce</span>
                        </h1>
                    </Reveal>

                    <Reveal delay={160}>
                        <p className="mb-hero-sub">
                            Empowering creators, vendors and agencies with beautiful tools that convert. From creator-first storefronts to a robust affiliate network — MarketBlack brings everything together.
                        </p>
                    </Reveal>

                    <Reveal delay={240}>
                        <div className="mb-hero-cta-row">
                            <Link href={isSignedIn ? '/dashboard' : `/auth?mode=login&next=${encodeURIComponent(pathname)}`} className="mb-btn mb-btn--primary">
                                {isSignedIn ? 'Dashboard' : 'Get Started Free '}
                                <ArrowRight size={17} />
                            </Link>
                            <Link href="#features" className="mb-btn mb-btn--ghost">
                                Explore Features
                            </Link>
                        </div>
                    </Reveal>

                    <Reveal delay={320}>
                        <div className="mb-hero-stats">
                            {[
                                { icon: Users, label: "Creators", value: "2k+" },
                                { icon: TrendingUp, label: "Payouts", value: "₦120M+" },
                                { icon: Shield, label: "Uptime", value: "99%" },
                            ].map((s) => (
                                <div key={s.label} className="mb-hero-stat-card">
                                    <s.icon size={17} className="mb-stat-icon" />
                                    <span className="mb-stat-value">{s.value}</span>
                                    <span className="mb-stat-label">{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </Reveal>
                </div>

                {/* Right – image */}
                <Reveal direction="left" delay={100}>
                    <div className="mb-hero-img-wrap">
                        <div className="mb-hero-img-inner">
                            <div className="mb-hero-img-box">
                                <Image
                                    src="/assets/marketing/about-us.png"
                                    alt="MarketBlack Platform"
                                    fill
                                    className="mb-hero-img"
                                    priority
                                />
                                <div className="mb-hero-img-overlay" />
                            </div>
                        </div>
                        <div className="mb-float-badge">
                            <div className="mb-float-icon">
                                <TrendingUp size={20} />
                            </div>
                            <div>
                                <p className="mb-float-title">Growing Fast</p>
                                <p className="mb-float-sub">Join 2k+ creators</p>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function VisionMission({ pathname, isSignedIn }: { pathname: string, isSignedIn: boolean }) {

    return (
        <section className="mb-section">
            <div className="mb-container mb-two-col">
                <Reveal>
                    <div className="mb-vision-left">
                        <h2 className="mb-section-heading">The Future of Social Commerce</h2>
                        <p className="mb-section-body">
                            MarketBlack is redefining how African creators and small brands sell online — mobile-first, community-driven, and built for rapid growth.
                        </p>
                        <div className="mb-stats-grid">
                            {stats.map((s) => (
                                <div key={s.label} className="mb-stat-tile">
                                    <div className="mb-stat-tile-value">{s.value}</div>
                                    <div className="mb-stat-tile-label">{s.label}</div>
                                </div>
                            ))}
                        </div>
                        <div className="mb-cta-row">
                            <Link href={isSignedIn ? '/dashboard' : `/auth?mode=signup&next=${encodeURIComponent(pathname)}`}>
                                <button
                                    className="mb-btn mb-btn--primary"
                                >
                                    {isSignedIn ? 'Dashboard' : 'Get Started'}
                                </button>
                            </Link>
                            <Link href="/contact-us" className="mb-inline-link">
                                Contact Sales
                            </Link>
                        </div>
                    </div>
                </Reveal>

                <Reveal delay={100}>
                    <div className="mb-vision-cards">
                        <div className="mb-glass-card">
                            <h3 className="mb-card-title">Our Vision</h3>
                            <p className="mb-card-body">
                                Make social commerce accessible and rewarding for every creator and small business across Africa.
                            </p>
                            <div className="mb-card-divider" />
                            <h4 className="mb-card-subtitle">Our Mission</h4>
                            <ul className="mb-mission-list">
                                {[
                                    "Ship beautiful, fast tools creators love.",
                                    "Enable transparent earnings and affiliate growth.",
                                    "Reduce friction for local payments and fulfillment.",
                                ].map((item) => (
                                    <li key={item}>
                                        <CheckCircle size={14} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="mb-glass-card mb-glass-card--alt">
                            <h4 className="mb-card-subtitle">Why MarketBlack</h4>
                            <p className="mb-card-body">
                                Unified tools, creator-first features, and affiliate infrastructure that scales. Built for the realities of African commerce.
                            </p>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function Features() {
    return (
        <section className="mb-section" id="features">
            <Blob style={{ bottom: "-120px", right: "-200px", width: "520px", height: "420px", opacity: 0.32 }} />
            <div className="mb-container">
                <Reveal direction="down">
                    <div className="mb-section-header">
                        <MBBadge>Platform</MBBadge>
                        <h2 className="mb-section-heading mb-section-heading--center">Powerful Features</h2>
                        <p className="mb-section-body mb-section-body--center">
                            Everything you need to grow your creator business
                        </p>
                    </div>
                </Reveal>

                <div className="mb-features-grid">
                    {features.map((f, i) => (
                        <Reveal key={f.label} delay={i * 55}>
                            <div className="mb-feature-card">
                                <IconWrap icon={f.icon} />
                                <h3 className="mb-feature-title">{f.label}</h3>
                                <p className="mb-feature-desc">{f.description}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Timeline() {
    return (
        <section className="mb-section">
            <Blob style={{ top: "5%", left: "-240px", width: "480px", height: "480px", opacity: 0.28 }} />
            <div className="mb-container">
                <Reveal direction="down">
                    <div className="mb-section-header">
                        <MBBadge>Story</MBBadge>
                        <h2 className="mb-section-heading mb-section-heading--center">Our Journey</h2>
                        <p className="mb-section-body mb-section-body--center">
                            From concept to continent-wide platform
                        </p>
                    </div>
                </Reveal>

                <div className="mb-timeline-wrap">
                    <div className="mb-timeline-line" />
                    {timeline.map((item, idx) => {
                        const isLeft = idx % 2 === 0;
                        const IconComponent = item.icon;
                        return (
                            <Reveal key={item.year} delay={idx * 80} direction={isLeft ? "right" : "left"}>
                                <div className={`mb-timeline-row ${isLeft ? "" : "mb-timeline-row--flip"}`}>
                                    {isLeft && <div className="mb-timeline-spacer" />}

                                    <div className="mb-timeline-node">
                                        <div
                                            className="mb-timeline-node-ring"
                                            style={{ borderColor: item.accent }}
                                        >
                                            <div
                                                className="mb-timeline-node-inner"
                                                style={{ background: item.accent }}
                                            >
                                                <IconComponent size={18} color="#fff" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-timeline-card">
                                        <span className="mb-timeline-year" style={{ color: item.accent }}>
                                            {item.year}
                                        </span>
                                        <h4 className="mb-timeline-title">{item.title}</h4>
                                        <p className="mb-timeline-body">{item.body}</p>
                                    </div>

                                    {!isLeft && <div className="mb-timeline-spacer" />}
                                </div>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function Team() {
    return (
        <section className="mb-section">
            <div className="mb-container">
                <Reveal direction="down">
                    <div className="mb-section-header">
                        <MBBadge>People</MBBadge>
                        <h2 className="mb-section-heading mb-section-heading--center">Meet Our Team</h2>
                        <p className="mb-section-body mb-section-body--center">
                            The passionate minds building the future of social commerce
                        </p>
                    </div>
                </Reveal>

                <div className="mb-team-grid">
                    {teamMembers.map((member, i) => (
                        <Reveal key={member.name} delay={i * 100}>
                            <div className="mb-team-card">
                                <div className="mb-team-avatar" style={{ background: member.avatarBg }}>
                                    {member.image ? (
                                        <div className="mb-team-avatar-img-wrap">
                                            <Image
                                                src={member.image}
                                                alt={member.name}
                                                fill
                                                className="mb-team-avatar-img"
                                            />
                                        </div>
                                    ) : (
                                        <span>{member.initial}</span>
                                    )}
                                </div>
                                <div className="mb-team-info">
                                    <p className="mb-team-role">{member.role}</p>
                                    <h4 className="mb-team-name">{member.name}</h4>
                                    <p className="mb-team-bio">{member.bio}</p>
                                    <div className="mb-chips">
                                        {member.expertise.map((e) => (
                                            <span key={e} className="mb-chip">{e}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function FounderMessage() {
    return (
        <section className="mb-section">
            <Blob style={{ bottom: "-140px", right: "-220px", width: "580px", height: "480px", opacity: 0.3 }} />
            <div className="mb-container">
                <div className="mb-founder-grid">
                    <Reveal>
                        <div className="mb-founder-left">
                            <MBBadge>From Our Founders</MBBadge>
                            <h2 className="mb-section-heading">
                                Built for creators,{" "}
                                <span className="mb-gradient-text">by creators</span>
                            </h2>
                            <p className="mb-section-body">
                                We built MarketBlack because creators deserve better — fewer tools to juggle, clearer monetization, and a platform that truly understands local markets. Our mission is simple: ship value, listen deeply, and build partnerships that last.
                            </p>
                            <div className="mb-founder-av-row">
                                {[
                                    { bg: "#10b981", label: "U" },
                                    { bg: "#6366f1", label: "A" },
                                    { bg: "#f59e0b", label: "G" },
                                ].map((av, i) => (
                                    <div
                                        key={av.label}
                                        className="mb-founder-av"
                                        style={{ background: av.bg, marginLeft: i > 0 ? "-10px" : "0" }}
                                    >
                                        {av.label}
                                    </div>
                                ))}
                                <div className="mb-founder-av-text">
                                    <p className="mb-float-title">The MarketBlack Team</p>
                                    <p className="mb-float-sub">Building the future of creator commerce</p>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    <div className="mb-founder-right">
                        {founderFeatures.map((f, i) => (
                            <Reveal key={f.title} delay={i * 70}>
                                <div className="mb-glass-card mb-founder-feature-card">
                                    <IconWrap icon={f.icon} small />
                                    <div>
                                        <h4 className="mb-card-subtitle">{f.title}</h4>
                                        <p className="mb-card-body mb-card-body--sm">{f.description}</p>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>

                <Reveal delay={200}>
                    <div className="mb-bottom-stats">
                        {[
                            { v: "99%", l: "Uptime" },
                            { v: "24/7", l: "Support" },
                            { v: "1000+", l: "Creators" },
                            { v: "Fast", l: "Payouts" },
                        ].map((s) => (
                            <div key={s.l} className="mb-bottom-stat">
                                <span className="mb-bottom-stat-value">{s.v}</span>
                                <span className="mb-bottom-stat-label">{s.l}</span>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function SocialProof() {
    return (
        <section className="mb-section">
            <div className="mb-container">
                <Reveal direction="down">
                    <h2 className="mb-section-heading mb-section-heading--center mb-section-heading--spaced">
                        Trusted by creators &amp; brands
                    </h2>
                </Reveal>
                <div className="mb-proof-grid">
                    {stats.map((s, i) => (
                        <Reveal key={s.label} delay={i * 60}>
                            <div className="mb-proof-card">
                                <div className="mb-proof-value">{s.value}</div>
                                <div className="mb-proof-label">{s.label}</div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CTA({ pathname, isSignedIn }: {
    pathname: string,
    isSignedIn: boolean,
}) {
    return (
        <section className="mb-section">
            <Blob style={{ top: "-120px", left: "50%", transform: "translateX(-50%)", width: "720px", height: "420px", opacity: 0.38 }} />
            <div className="mb-container mb-container--narrow">
                <Reveal direction="down">
                    <div className="mb-section-header">
                        <MBBadge>Limited Time</MBBadge>
                        <h2 className="mb-section-heading mb-section-heading--center">Join the Movement</h2>
                        <p className="mb-section-body mb-section-body--center">
                            Be among the first creators building the future of social commerce on MarketBlack.
                        </p>
                    </div>
                </Reveal>

                <Reveal delay={80}>
                    <div className="mb-cta-box">
                        <h4 className="mb-cta-box-title">Early User Perks</h4>
                        <p className="mb-cta-box-sub">Join today and unlock exclusive benefits</p>

                        <div className="mb-perks-list">
                            {perks.map((p) => (
                                <div key={p.title} className="mb-perk-row">
                                    <IconWrap icon={p.icon} small />
                                    <div>
                                        <p className="mb-perk-title">{p.title}</p>
                                        <p className="mb-perk-desc">{p.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link href={isSignedIn ? 'Dashboard' : `/auth?mode=signup&next=${encodeURIComponent(pathname)}`} className="mb-btn mb-btn--primary mb-btn--full">
                            Get Started Now <ArrowRight size={17} />
                        </Link>
                        <p className="mb-cta-fine">
                            No credit card required · Free forever plan available
                        </p>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function FAQ() {
    const [open, setOpen] = useState<number | null>(null);

    return (
        <section className="mb-section">
            <Blob style={{ bottom: "-80px", left: "-200px", width: "480px", height: "380px", opacity: 0.27 }} />
            <div className="mb-container mb-container--narrow">
                <Reveal direction="down">
                    <div className="mb-section-header">
                        <MBBadge>FAQ</MBBadge>
                        <h2 className="mb-section-heading mb-section-heading--center">Frequently Asked Questions</h2>
                        <p className="mb-section-body mb-section-body--center">
                            Answers to the most common questions about MarketBlack.
                        </p>
                    </div>
                </Reveal>

                <div className="mb-faq-list">
                    {faqs.map((f, i) => (
                        <Reveal key={i} delay={i * 45}>
                            <div
                                className={`mb-faq-item ${open === i ? "mb-faq-item--open" : ""}`}
                                onClick={() => setOpen(open === i ? null : i)}
                            >
                                <div className="mb-faq-question">
                                    <span>{f.q}</span>
                                    <span className="mb-faq-chevron">{open === i ? "−" : "+"}</span>
                                </div>
                                {open === i && <p className="mb-faq-answer">{f.a}</p>}
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = `

  .mb-root {
    --mb-green: #10b981;
    --mb-green-light: #34d399;
    --mb-green-dark: #059669;
    --mb-green-dim: rgba(16,185,129,0.1);
    --mb-green-border: rgba(16,185,129,0.2);

    /* Light defaults */
    --mb-bg: #f9fdfb;
    --mb-bg-2: #f0faf5;
    --mb-bg-card: rgba(255,255,255,0.9);
    --mb-border: rgba(16,185,129,0.14);
    --mb-border-hover: rgba(16,185,129,0.32);
    --mb-text: #0c1a12;
    --mb-text-2: #1f4033;
    --mb-text-muted: #4b7363;
    --mb-shadow: 0 2px 16px rgba(16,185,129,0.07);
    --mb-shadow-lg: 0 10px 40px rgba(16,185,129,0.12);
    --mb-blob: rgba(52,211,153,0.18);
  }

  .dark .mb-root {
    --mb-bg: #060f0a;
    --mb-bg-2: #0b1912;
    --mb-bg-card: rgba(10,24,16,0.88);
    --mb-border: rgba(16,185,129,0.13);
    --mb-border-hover: rgba(16,185,129,0.32);
    --mb-text: #ecfdf5;
    --mb-text-2: #a7f3d0;
    --mb-text-muted: rgba(167,243,208,0.55);
    --mb-shadow: 0 2px 16px rgba(0,0,0,0.35);
    --mb-shadow-lg: 0 10px 40px rgba(0,0,0,0.5);
    --mb-blob: rgba(16,185,129,0.16);
  }

  /* Reset inside root */
  .mb-root *, .mb-root *::before, .mb-root *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .mb-root { background: var(--mb-bg); color: var(--mb-text); position: relative; overflow-x: visible; transition: background 0.3s, color 0.3s; }

  /* Blob */
  .mb-blob { position: absolute; border-radius: 50%; background: radial-gradient(circle, var(--mb-blob), transparent 72%); pointer-events: none; z-index: 0; filter: blur(48px); }

  /* Container */
  .mb-container { max-width: 1300px; margin: 0 auto; padding: 0 2rem; position: relative; z-index: 1; }
  .mb-container--narrow { max-width: 850px; }

  /* Section */
  .mb-section { padding: 96px 0; position: relative; }
  .mb-section--hero { padding-top: 6rem; padding-bottom: 80px; }

  /* Badge */
  .mb-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 999px; background: var(--mb-green-dim); border: 1px solid var(--mb-green-border); color: var(--mb-green); font-size: 13px; font-weight: 600; letter-spacing: 0.01em; }

  /* Section header */
  .mb-section-header { text-align: center; margin-bottom: 60px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
  .mb-section-heading {  font-weight: 800; font-size: clamp(26px, 4vw, 42px); color: var(--mb-text); line-height: 1.08; }
  .mb-section-heading--center { text-align: center; }
  .mb-section-heading--spaced { margin-bottom: 2rem; }
  .mb-section-body { font-size: 18px; color: var(--mb-text-muted); line-height: 1.72; max-width: 660px; }
  .mb-section-body--center { text-align: center; margin: 0 auto; }

  /* Gradient text */
  .mb-gradient-text { background: linear-gradient(130deg, var(--mb-green-light), var(--mb-green-dark)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

  /* Buttons */
  .mb-btn { display: inline-flex; align-items: center; gap: 8px; padding: 13px 26px; border-radius: 12px; font-size: 15px; font-weight: 600; cursor: pointer; border: none; text-decoration: none; transition: all 0.2s; }
  .mb-btn--primary { background: var(--mb-green); color: #fff; box-shadow: 0 4px 18px rgba(16,185,129,0.28); }
  .mb-btn--primary:hover { background: var(--mb-green-dark); box-shadow: 0 6px 26px rgba(16,185,129,0.42); transform: translateY(-1px); }
  .mb-btn--ghost { background: var(--mb-bg-card); color: var(--mb-text); border: 1px solid var(--mb-border); backdrop-filter: blur(8px); }
  .mb-btn--ghost:hover { border-color: var(--mb-border-hover); }
  .mb-btn--full { width: 100%; justify-content: center; }

  /* Icon wrap */
  .mb-icon-wrap { width: 52px; height: 52px; border-radius: 14px; background: var(--mb-green-dim); border: 1px solid var(--mb-green-border); display: flex; align-items: center; justify-content: center; color: var(--mb-green); margin: 0 auto 18px; flex-shrink: 0; }
  .mb-icon-wrap--sm { width: 42px; height: 42px; border-radius: 11px; margin: 0; }

  /* Glass card */
  .mb-glass-card { background: var(--mb-bg-card); border: 1px solid var(--mb-border); border-radius: 20px; padding: 28px; backdrop-filter: blur(12px); box-shadow: var(--mb-shadow); }
  .mb-glass-card--alt { background: var(--mb-bg-2); }
  .mb-card-title {  font-size: 18px; font-weight: 700; color: var(--mb-text); margin-bottom: 10px; }
  .mb-card-subtitle {  font-size: 15px; font-weight: 700; color: var(--mb-text); margin-bottom: 8px; }
  .mb-card-body { font-family: 'Instrument Serif', serif; font-size: 16px; color: var(--mb-text-muted); line-height: 1.68; }
  .mb-card-body--sm { font-size: 14px; }
  .mb-card-divider { height: 1px; background: var(--mb-border); margin: 18px 0; }
  .mb-mission-list { list-style: none; display: flex; flex-direction: column; gap: 9px; font-family: 'Instrument Serif', serif; font-size: 15px; color: var(--mb-text-muted); }
  .mb-mission-list li { display: flex; align-items: center; gap: 9px; }
  .mb-mission-list li svg { color: var(--mb-green); flex-shrink: 0; }

  /* ── HERO ── */
  .mb-hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; }
  .mb-hero-left { display: flex; flex-direction: column; gap: 26px; }
  .mb-hero-heading {  font-weight: 800; font-size: clamp(36px, 5vw, 58px); line-height: 1.05; color: var(--mb-text); }
  .mb-hero-sub { font-family: 'Instrument Serif', serif; font-size: 19px; color: var(--mb-text-muted); line-height: 1.68; max-width: 600px; }
  .mb-hero-cta-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .mb-hero-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .mb-hero-stat-card { padding: 16px 12px; border-radius: 14px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); backdrop-filter: blur(10px); display: flex; flex-direction: column; gap: 5px; box-shadow: var(--mb-shadow); }
  .mb-stat-icon { color: var(--mb-green); }
  .mb-stat-value {  font-size: 21px; font-weight: 800; color: var(--mb-text); }
  .mb-stat-label { font-size: 12px; color: var(--mb-text-muted); }

  /* Hero image */
  .mb-hero-img-wrap { position: relative; }
  .mb-hero-img-inner { border-radius: 22px; overflow: visible; }
  .mb-hero-img-box { position: relative; aspect-ratio: 4/3; border-radius: 18px; overflow: hidden; border: 1px solid var(--mb-border); box-shadow: var(--mb-shadow-lg); }
  .mb-hero-img { object-fit: cover; object-position: center; }
  .mb-hero-img-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(6,15,10,0.3), transparent); }
  .mb-float-badge { position: absolute; bottom: -22px; left: -26px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); border-radius: 16px; padding: 14px 18px; display: flex; align-items: center; gap: 12px; box-shadow: var(--mb-shadow-lg); backdrop-filter: blur(16px); }
  .mb-float-icon { width: 40px; height: 40px; border-radius: 10px; background: var(--mb-green-dim); border: 1px solid var(--mb-green-border); display: flex; align-items: center; justify-content: center; color: var(--mb-green); }
  .mb-float-title { font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 14px; color: var(--mb-text); }
  .mb-float-sub { font-size: 12px; color: var(--mb-text-muted); }

  /* ── VISION ── */
  .mb-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: start; }
  .mb-vision-left { display: flex; flex-direction: column; gap: 24px; }
  .mb-vision-cards { display: flex; flex-direction: column; gap: 16px; }
  .mb-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .mb-stat-tile { padding: 18px; border-radius: 14px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); }
  .mb-stat-tile-value {  font-size: 26px; font-weight: 800; color: var(--mb-text); }
  .mb-stat-tile-label { font-size: 13px; color: var(--mb-text-muted); margin-top: 4px; }
  .mb-cta-row { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
  .mb-inline-link { color: var(--mb-text-muted); font-size: 14px; text-decoration: underline; text-underline-offset: 3px; }

  /* ── FEATURES ── */
  .mb-features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .mb-feature-card { padding: 30px 24px; border-radius: 20px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); text-align: center; box-shadow: var(--mb-shadow); backdrop-filter: blur(8px); transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; }
  .mb-feature-card:hover { border-color: var(--mb-border-hover); box-shadow: var(--mb-shadow-lg); transform: translateY(-3px); }
  .mb-feature-title {  font-weight: 700; font-size: 16px; color: var(--mb-text); margin-bottom: 10px; }
  .mb-feature-desc { font-family: 'Instrument Serif', serif; font-size: 15px; color: var(--mb-text-muted); line-height: 1.62; }

  /* ── TIMELINE ── */
  .mb-timeline-wrap { position: relative; display: flex; flex-direction: column; gap: 44px; }
  .mb-timeline-line { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: linear-gradient(to bottom, var(--mb-green-border), transparent); transform: translateX(-50%); z-index: 0; }
  .mb-timeline-row { display: flex; align-items: center; gap: 28px; position: relative; z-index: 1; }
  .mb-timeline-row--flip { flex-direction: row-reverse; }
  .mb-timeline-spacer { flex: 1; }
  .mb-timeline-node { flex-shrink: 0; }
  .mb-timeline-node-ring { width: 62px; height: 62px; border-radius: 50%; border: 2px solid; display: flex; align-items: center; justify-content: center; background: var(--mb-bg); }
  .mb-timeline-node-inner { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
  .mb-timeline-card { flex: 1; background: var(--mb-bg-card); border: 1px solid var(--mb-border); border-radius: 20px; padding: 28px; box-shadow: var(--mb-shadow); backdrop-filter: blur(10px); transition: border-color 0.2s; }
  .mb-timeline-card:hover { border-color: var(--mb-border-hover); }
  .mb-timeline-year {  font-size: 12px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; display: block; margin-bottom: 8px; }
  .mb-timeline-title {  font-weight: 800; font-size: 20px; color: var(--mb-text); margin-bottom: 10px; }
  .mb-timeline-body { font-family: 'Instrument Serif', serif; font-size: 15px; color: var(--mb-text-muted); line-height: 1.68; }

  /* ── TEAM ── */
  .mb-team-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .mb-team-card { border-radius: 24px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); overflow: hidden; box-shadow: var(--mb-shadow); transition: border-color 0.22s, box-shadow 0.22s, transform 0.22s; }
  .mb-team-card:hover { border-color: var(--mb-border-hover); box-shadow: var(--mb-shadow-lg); transform: translateY(-4px); }
  .mb-team-avatar { width: 100%; aspect-ratio: 3/2; display: flex; align-items: center; justify-content: center;  font-size: 56px; font-weight: 800; color: #fff; position: relative; }
  .mb-team-avatar-img-wrap { position: absolute; inset: 0; }
  .mb-team-avatar-img { object-fit: cover; object-position: center top; }
  .mb-team-info { padding: 24px; }
  .mb-team-role { font-size: 11px; font-weight: 700; color: var(--mb-green); letter-spacing: 0.09em; text-transform: uppercase; margin-bottom: 4px; }
  .mb-team-name {  font-weight: 800; font-size: 19px; color: var(--mb-text); margin-bottom: 10px; }
  .mb-team-bio { font-family: 'Instrument Serif', serif; font-size: 14px; color: var(--mb-text-muted); line-height: 1.62; margin-bottom: 14px; }
  .mb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .mb-chip { padding: 4px 11px; border-radius: 999px; background: var(--mb-green-dim); border: 1px solid var(--mb-green-border); font-size: 11px; color: var(--mb-green); font-weight: 600; }

  /* ── FOUNDER ── */
  .mb-founder-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; margin-bottom: 48px; }
  .mb-founder-left { display: flex; flex-direction: column; gap: 24px; }
  .mb-founder-right { display: flex; flex-direction: column; gap: 14px; }
  .mb-founder-feature-card { display: flex; align-items: flex-start; gap: 16px; }
  .mb-founder-av-row { display: flex; align-items: center; }
  .mb-founder-av { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center;  font-size: 14px; font-weight: 800; color: #fff; border: 2px solid var(--mb-bg); }
  .mb-founder-av-text { margin-left: 14px; }
  .mb-bottom-stats { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--mb-border); border-radius: 20px; overflow: hidden; background: var(--mb-bg-card); }
  .mb-bottom-stat { padding: 28px 20px; text-align: center; border-right: 1px solid var(--mb-border); }
  .mb-bottom-stat:last-child { border-right: none; }
  .mb-bottom-stat-value {  font-size: 32px; font-weight: 800; color: var(--mb-text); display: block; }
  .mb-bottom-stat-label { font-size: 13px; color: var(--mb-text-muted); margin-top: 4px; }

  /* ── SOCIAL PROOF ── */
  .mb-proof-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .mb-proof-card { padding: 32px 20px; border-radius: 20px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); text-align: center; box-shadow: var(--mb-shadow); transition: border-color 0.2s; }
  .mb-proof-card:hover { border-color: var(--mb-border-hover); }
  .mb-proof-value {  font-size: 28px; font-weight: 800; color: var(--mb-text); }
  .mb-proof-label { font-size: 13px; color: var(--mb-text-muted); margin-top: 6px; }

  /* ── CTA ── */
  .mb-cta-box { background: var(--mb-bg-card); border: 1px solid var(--mb-border); border-radius: 24px; padding: 40px 36px; box-shadow: var(--mb-shadow-lg); backdrop-filter: blur(16px); }
  .mb-cta-box-title {  font-size: 24px; font-weight: 800; color: var(--mb-text); text-align: center; margin-bottom: 6px; }
  .mb-cta-box-sub { text-align: center; color: var(--mb-text-muted); font-size: 14px; margin-bottom: 28px; font-family: 'Instrument Serif', serif; }
  .mb-perks-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 28px; }
  .mb-perk-row { display: flex; align-items: flex-start; gap: 14px; padding: 16px; border-radius: 14px; background: var(--mb-bg-2); border: 1px solid var(--mb-border); transition: border-color 0.2s; }
  .mb-perk-row:hover { border-color: var(--mb-border-hover); }
  .mb-perk-title { font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 15px; color: var(--mb-text); margin-bottom: 2px; }
  .mb-perk-desc { font-size: 13px; color: var(--mb-text-muted); }
  .mb-cta-fine { text-align: center; font-size: 12px; color: var(--mb-text-muted); margin-top: 14px; font-family: 'Instrument Serif', serif; }

  /* ── FAQ ── */
  .mb-faq-list { display: flex; flex-direction: column; gap: 10px; }
  .mb-faq-item { border-radius: 16px; background: var(--mb-bg-card); border: 1px solid var(--mb-border); padding: 22px 24px; cursor: pointer; transition: border-color 0.2s; }
  .mb-faq-item:hover, .mb-faq-item--open { border-color: var(--mb-border-hover); }
  .mb-faq-question { display: flex; justify-content: space-between; align-items: center; gap: 16px;  font-weight: 700; font-size: 16px; color: var(--mb-text); }
  .mb-faq-chevron { font-size: 22px; color: var(--mb-green); flex-shrink: 0; line-height: 1; }
  .mb-faq-answer { font-family: 'Instrument Serif', serif; font-size: 15px; color: var(--mb-text-muted); line-height: 1.72; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--mb-border); }

  /* ── RESPONSIVE ── */
  @media (max-width: 900px) {
    .mb-hero-grid, .mb-two-col, .mb-founder-grid { grid-template-columns: 1fr; }
    .mb-hero-left { text-align: center; align-items: center; }
    .mb-hero-sub { margin: 0 auto; }
    .mb-features-grid { grid-template-columns: 1fr 1fr; }
    .mb-team-grid { grid-template-columns: 1fr 1fr; }
    .mb-proof-grid { grid-template-columns: 1fr 1fr; }
    .mb-bottom-stats { grid-template-columns: repeat(2, 1fr); }
    .mb-bottom-stat:nth-child(2) { border-right: none; }
    .mb-bottom-stat { border-bottom: 1px solid var(--mb-border); }
    .mb-bottom-stat:nth-child(3), .mb-bottom-stat:nth-child(4) { border-bottom: none; }
    .mb-timeline-line { left: 28px; }
    .mb-timeline-row, .mb-timeline-row--flip { flex-direction: row !important; }
    .mb-timeline-spacer { display: none; }
  }
@media (max-width: 375px) {
    .mb-section { padding: 5rem 0; }
    .mb-features-grid, .mb-team-grid { grid-template-columns: 1fr; }
    .mb-proof-grid { grid-template-columns: 1fr}
    .mb-stats-grid { grid-template-columns: 1fr 1fr; }
    .mb-hero-stats { grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .mb-cta-box { padding: 28px 20px; }
  }
  @media (max-width: 580px) {
    .mb-section { padding: 5rem 0; }
    .mb-features-grid, .mb-team-grid { grid-template-columns: 1fr; }
    .mb-proof-grid { grid-template-columns: 1fr 1fr; }
    .mb-stats-grid { grid-template-columns: 1fr 1fr; }
    .mb-hero-stats { grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .mb-cta-box { padding: 28px 20px; }
  }
`;

// ─── ROOT COMPONENT ───────────────────────────────────────────────────────────

export default function AboutUs() {
    const pathname = usePathname()
    const { isSignedIn } = useAuth()
    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: styles }} />
            <div className="mb-root">
                <div className="xs:px-4 500:px-6 sm:px-10 md:px-12 lg:px-16">
                    <Hero pathname={pathname} isSignedIn={isSignedIn} />
                    <VisionMission pathname={pathname} isSignedIn={isSignedIn} />
                    <Features />
                    <Timeline />
                    <Team />
                    <FounderMessage />
                    <SocialProof />
                    <CTA pathname={pathname} isSignedIn={isSignedIn} />
                    <FAQ />
                </div>
            </div>
        </>
    );
}