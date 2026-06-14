'use client'

import Link from 'next/link'
import {
    Users,
    Wallet,
    ShieldCheck,
    Sparkles,
    ArrowRight,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { AffiliateApplicationDialog } from './affiliate-multi-step'

export default function AffiliateHowItWorksClientPage({
    isAffiliate,
}: {
    isAffiliate: boolean
}) {
    const [open, setOpen] = useState(false)
    const headerRef = useRef<HTMLDivElement>(null)
    const stepsRef = useRef<HTMLDivElement>(null)
    const commissionRef = useRef<HTMLDivElement>(null)
    const [headerIn, setHeaderIn] = useState(false)
    const [stepsIn, setStepsIn] = useState(false)
    const [commissionIn, setCommissionIn] = useState(false)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        // Pull the identifier directly from the DOM element attribute
                        const section = entry.target.getAttribute('data-animate');

                        if (section === 'header') setHeaderIn(true);
                        if (section === 'steps') setStepsIn(true);
                        if (section === 'commission') setCommissionIn(true);

                        // Optional Performance Optimization: 
                        // Once a section animates in, stop watching it to save CPU cycles
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: '0px 0px -50px 0px' // Slightly triggers before entry for smoother user experience
            }
        );

        // Securely query your assigned elements inside the layout block
        const elements = document.querySelectorAll('[data-animate]');
        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, []);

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

                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .header-animate {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .header-animate:nth-child(2) {
                    animation-delay: 0.1s;
                }

                .steps-animate {
                    animation: fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .step-card {
                    animation: fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .step-card:nth-child(2) {
                    animation-delay: 0.1s;
                }

                .step-card:nth-child(3) {
                    animation-delay: 0.2s;
                }

                .commission-animate {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .info-block {
                    animation: fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }

                .info-block:nth-child(2) {
                    animation-delay: 0.08s;
                }

                .info-block:nth-child(3) {
                    animation-delay: 0.16s;
                }

                .info-block:nth-child(4) {
                    animation-delay: 0.24s;
                }

                .cta-animate {
                    animation: fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
            `}</style>

            <div className="relative w-full min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-black overflow-hidden flex flex-col items-center">
                {/* Background layers */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Radial gradients */}
                    <div className="absolute top-0 right-1/3 w-96 h-96 bg-green-500/15 rounded-full blur-3xl opacity-60" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl opacity-40" />

                    {/* Grid overlay */}
                    <div
                        className="absolute inset-0 opacity-[0.08]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, #22c55e44 1px, transparent 1px), linear-gradient(to bottom, #22c55e44 1px, transparent 1px)',
                            backgroundSize: '60px 60px',
                        }}
                    />
                </div>

                {/* Main content */}
                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-34 flex flex-col items-center">
                    {/* Header */}
                    <div
                        ref={headerRef}
                        data-animate="header"
                        className={`text-center space-y-5 mb-20 ${headerIn ? '' : 'opacity-0'
                            }`}
                    >
                        <h1
                            className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight ${headerIn ? 'header-animate' : ''
                                }`}
                        >
                            <span className="text-white">How the </span>
                            <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                                Affiliate Program
                            </span>
                            <span className="text-white"> Works</span>
                        </h1>

                        <p
                            className={`text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed ${headerIn ? 'header-animate' : 'opacity-0'
                                }`}
                        >
                            A simple, powerful system that rewards you for helping creators,
                            entrepreneurs and businesses discover our platform.
                        </p>
                    </div>

                    {/* 3 Step Process */}
                    <div
                        ref={stepsRef}
                        data-animate="steps"
                        className={`w-full grid grid-cols-1 md:grid-cols-3 gap-6 mb-24 ${stepsIn ? '' : 'opacity-0'
                            }`}
                    >
                        <StepCard
                            isVisible={stepsIn}
                            icon={<Users className="w-8 h-8 text-green-400" />}
                            title="1. Share Your Link"
                            desc="Use your unique affiliate link to invite creators and businesses. Anyone who signs up becomes your referral."
                        />

                        <StepCard
                            isVisible={stepsIn}
                            icon={<Wallet className="w-8 h-8 text-green-400" />}
                            title="2. Earn Automatically"
                            desc="Whenever your referral buys a store, you earn a commission instantly — no manual approval needed."
                        />

                        <StepCard
                            isVisible={stepsIn}
                            icon={<Sparkles className="w-8 h-8 text-green-400" />}
                            title="3. Grow Beyond Direct Referrals"
                            desc="Become an Affiliate Parent and earn overrides when your child affiliates generate paid conversions."
                        />
                    </div>

                    {/* Commission Structure */}
                    <section
                        ref={commissionRef}
                        data-animate="commission"
                        className={`max-w-4xl w-full ${commissionIn ? '' : 'opacity-0'
                            }`}
                    >
                        <div className={commissionIn ? 'commission-animate' : ''}>
                            <h2 className="text-3xl sm:text-4xl font-black text-center mb-4">
                                <span className="text-white">Commission </span>
                                <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                                    Structure
                                </span>
                            </h2>
                            <p className="text-center text-gray-400 mb-12">
                                Multiple ways to earn based on your involvement and tier
                            </p>
                        </div>

                        <div className="space-y-4">
                            <InfoBlock
                                isVisible={commissionIn}
                                title="₦1,500 — Standard Referral"
                                text="Earn ₦1,500 anytime someone signs up through your link and purchases a store."
                            />

                            <InfoBlock
                                isVisible={commissionIn}
                                title="₦2,500 — Affiliate Parent Referral"
                                text="If you become an approved Affiliate Parent, every store purchased through your special parent link gives you ₦2,500."
                            />

                            <InfoBlock
                                isVisible={commissionIn}
                                title="₦2,000 / ₦500 — Child Split Earnings"
                                text="When your child affiliate refers a paying customer, they earn ₦2,000 and you earn ₦500 override."
                            />

                            <InfoBlock
                                isVisible={commissionIn}
                                icon={<ShieldCheck className="w-5 h-5 text-green-400" />}
                                title="Deduplication Protection"
                                text="We automatically stop duplicate payouts. A user can only be credited once, and self-referrals are blocked."
                            />
                        </div>
                    </section>

                    {/* CTA */}
                    <div
                        className={`mt-24 ${commissionIn ? 'cta-animate' : 'opacity-0'
                            }`}
                    >
                        {isAffiliate ? (
                            <Link
                                href="/affiliate-program#dashboard"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 transition-all duration-300 group"
                            >
                                Go to Your Dashboard
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        ) : (
                            <button
                                onClick={() => setOpen(true)}
                                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 transition-all duration-300 group cursor-pointer"
                            >
                                Apply for Affiliate Program
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        )}
                    </div>

                    <AffiliateApplicationDialog open={open} setOpen={setOpen} />
                </div>
            </div>
        </>
    )
}

/* Reusable Components */

function StepCard({
    icon,
    title,
    desc,
    isVisible,
}: {
    icon: React.ReactNode
    title: string
    desc: string
    isVisible: boolean
}) {
    return (
        <div
            className={`step-card p-7 sm:p-8 rounded-2xl backdrop-blur-sm bg-gradient-to-br from-white/5 to-white/[0.02] border border-green-500/20 hover:border-green-500/40 transition-all duration-300 flex flex-col gap-4 group hover:shadow-lg hover:shadow-green-500/10 ${isVisible ? '' : 'opacity-0'
                }`}
        >
            <div className="p-3 rounded-xl bg-green-500/15 border border-green-500/30 w-fit group-hover:bg-green-500/25 transition-colors">
                {icon}
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-white">{title}</h3>

            <p className="text-sm sm:text-base text-gray-400 leading-relaxed flex-1">
                {desc}
            </p>

            <div className="h-1 w-12 bg-gradient-to-r from-green-500 to-emerald-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    )
}

function InfoBlock({
    title,
    text,
    icon,
    isVisible,
}: {
    title: string
    text: string
    icon?: React.ReactNode
    isVisible: boolean
}) {
    return (
        <div
            className={`info-block p-6 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-green-500/20 hover:border-green-500/40 transition-all duration-300 group ${isVisible ? '' : 'opacity-0'
                }`}
        >
            <h4 className="font-bold text-white flex items-center gap-3">
                {icon && <span className="flex-shrink-0">{icon}</span>}
                <span>{title}</span>
            </h4>
            <p className="mt-3 text-sm text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                {text}
            </p>
        </div>
    )
}