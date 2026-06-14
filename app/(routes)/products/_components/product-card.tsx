'use client'

import React, { useEffect, useState, useCallback, memo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Loader2, Sparkles, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { productPlans } from './lib/data'
import { RootUser } from '@/lib/server/getUserCached'

interface ProductCardClientProps {
    userDetails: RootUser | null
    setStoreModal: React.Dispatch<React.SetStateAction<boolean>>
}

export const ProductCardClient = memo(
    function ProductCardClient({
        userDetails,
        setStoreModal
    }: ProductCardClientProps) {
        const [processing, setProcessing] = useState(false)
        const [plan, setPlan] = useState<string>('')
        const [cardStates, setCardStates] = useState<{ [key: number]: boolean }>({})

        const hasStore =
            userDetails?.storeSubscriptionStatus
                ?.trim()
                .toLowerCase() === 'active'

        const handlePlanClick = useCallback(
            (isProPlan: boolean, planName: string) => {
                if (isProPlan) {
                    toast.info('🚀 Pro Plan coming soon!')
                    return
                }

                if (!userDetails) {
                    toast.info('Please sign in first')
                    return
                }

                if (hasStore) {
                    toast.info('You already have an active store')
                    return
                }

                toast.info(`You have selected the ${planName}`)

                setPlan(planName)
                setStoreModal(true)
            },
            [userDetails, hasStore]
        )

        return (
            <>
                <style>{`
                    @keyframes card-fade-in {
                        from { 
                            opacity: 0; 
                            transform: translateY(16px);
                        }
                        to { 
                            opacity: 1; 
                            transform: translateY(0);
                        }
                    }

                    @keyframes glow-pulse {
                        0%, 100% { 
                            opacity: 0.5;
                        }
                        50% { 
                            opacity: 0.8;
                        }
                    }

                    @keyframes feature-dot-glow {
                        0%, 100% { 
                            box-shadow: 0 0 6px rgba(34,197,94,0.5);
                        }
                        50% { 
                            box-shadow: 0 0 12px rgba(34,197,94,0.8);
                        }
                    }

                    .card-visible {
                        animation: card-fade-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                    }

                    .product-card {
                        position: relative;
                    }

                    .product-card::before {
                        content: '';
                        position: absolute;
                        inset: 0;
                        border-radius: 28px;
                        padding: 1px;
                        background: linear-gradient(135deg, rgba(34,197,94,0.3) 0%, rgba(34,197,94,0.1) 50%, transparent 100%);
                        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                        -webkit-mask-composite: xor;
                        mask-composite: exclude;
                        pointer-events: none;
                        opacity: 0;
                        transition: opacity 0.3s ease;
                    }

                    .product-card:hover::before {
                        opacity: 1;
                    }

                    .feature-dot {
                        animation: feature-dot-glow 3s ease-in-out infinite;
                    }

                    .button-shine {
                        position: relative;
                        overflow: hidden;
                    }

                    .button-shine::after {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: -100%;
                        width: 100%;
                        height: 100%;
                        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
                        transition: left 0.5s ease;
                    }

                    .button-shine:hover::after {
                        left: 100%;
                    }

                    .price-glow {
                        position: relative;
                        color: #4ade80;
                        font-weight: 700;
                    }

                    .price-glow::after {
                        content: '';
                        position: absolute;
                        inset: -4px;
                        border-radius: 6px;
                        background: rgba(34,197,94,0.1);
                        z-index: -1;
                        transition: all 0.3s ease;
                    }

                    .product-card:hover .price-glow::after {
                        background: rgba(34,197,94,0.2);
                        box-shadow: 0 0 16px rgba(34,197,94,0.2);
                    }
                `}</style>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
                    {productPlans.map((plan, idx) => {
                        const isProPlan = plan.label.toLowerCase().includes('pro')
                        const isVisible = cardStates[idx]

                        return (
                            <Card
                                key={idx}
                                className={cn(
                                    'product-card relative flex flex-col h-full overflow-hidden',
                                    'rounded-[28px] border border-white/8',
                                    'bg-gradient-to-br from-white/[0.02] via-gray-950/80 to-black',
                                    'backdrop-blur-sm transition-all duration-300',
                                    'hover:border-green-500/25 hover:shadow-[0_0_80px_rgba(34,197,94,0.1)]',
                                    isProPlan && 'opacity-45 blur-[0.5px] cursor-not-allowed',
                                    isVisible && 'card-visible'
                                )}
                            >
                                {/* ── Subtle radial glow ─────────────────────── */}
                                <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
                                <div className="absolute -bottom-20 left-10 w-60 h-60 bg-emerald-500/4 rounded-full blur-3xl pointer-events-none -z-10" />

                                {/* ── Top neon accent line ──────────────────── */}
                                <div className="absolute top-0 left-0 right-0 h-[0.5px] bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />

                                <CardContent className="relative z-10 flex flex-col h-full p-7 sm:p-8">
                                    {/* ── HEADER SECTION ────────────────────── */}
                                    <div className="space-y-5">
                                        {/* Plan name and price */}
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <CardTitle className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-1.5">
                                                    {plan.label}
                                                </CardTitle>
                                                <p className="text-[11px] font-semibold text-green-400/70 uppercase tracking-widest">
                                                    Commerce Plan
                                                </p>
                                            </div>
                                        </div>

                                        {/* Price badge */}
                                        <div className="inline-flex items-baseline gap-1">
                                            <span className="price-glow text-2xl sm:text-3xl">
                                                ₦{plan.price.toLocaleString()}
                                            </span>
                                            <span className="text-xs text-gray-500">/month</span>
                                        </div>

                                        {/* ── Fine divider ──────────────────────── */}
                                        <div className="h-px bg-gradient-to-r from-green-500/20 via-white/5 to-transparent" />

                                        {/* ── FEATURES LIST ─────────────────────── */}
                                        <div className="space-y-3.5">
                                            {plan.planFeatures.slice(0, 4).map((feature, i) => (
                                                <div key={i} className="flex gap-3 items-start group">
                                                    {/* Feature indicator */}
                                                    <div className="mt-1.5 flex-shrink-0">
                                                        <div className="feature-dot w-2 h-2 rounded-full bg-green-400" />
                                                    </div>
                                                    {/* Feature text */}
                                                    <p className="text-sm text-gray-300/90 leading-relaxed font-medium group-hover:text-gray-200 transition-colors">
                                                        {feature.description}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* ── Spacer ────────────────────────────── */}
                                    <div className="flex-1" />

                                    {/* ── CTA SECTION ───────────────────────── */}
                                    <div className="mt-8 space-y-3.5">
                                        {/* Subtle info badges */}
                                        <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                                            <div className="flex items-center gap-1">
                                                <span className="w-1 h-1 rounded-full bg-green-500" />
                                                Instant Setup
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className="w-1 h-1 rounded-full bg-green-500" />
                                                Secure
                                            </div>
                                        </div>

                                        {/* CTA Button */}
                                        <Button
                                            className={cn(
                                                'w-full py-6 rounded-2xl font-semibold text-base transition-all duration-300',
                                                'button-shine relative group',
                                                isProPlan
                                                    ? 'bg-white/5 text-gray-500 hover:bg-white/8 cursor-not-allowed'
                                                    : cn(
                                                        'bg-green-500 text-black hover:bg-green-400',
                                                        'shadow-[0_0_30px_rgba(34,197,94,0.25)] hover:shadow-[0_0_50px_rgba(34,197,94,0.35)]',
                                                        'group-hover:translate-y-[-1px]'
                                                    ),
                                                hasStore && !isProPlan && 'opacity-50 pointer-events-none'
                                            )}
                                            onClick={() => handlePlanClick(isProPlan, plan.label)}
                                            disabled={processing}
                                        >
                                            <span className="relative flex items-center justify-center gap-2">
                                                {isProPlan ? (
                                                    <>
                                                        <Sparkles className="w-4 h-4" />
                                                        Coming Soon
                                                    </>
                                                ) : processing ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Processing...
                                                    </>
                                                ) : hasStore ? (
                                                    <>
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        Active Plan
                                                    </>
                                                ) : (
                                                    <>
                                                        Start Building
                                                        <ArrowRight className="w-4 h-4" />
                                                    </>
                                                )}
                                            </span>
                                        </Button>

                                        {/* Footer note */}
                                        <p className="text-center text-[10px] text-gray-500 font-medium">
                                            No credit card required
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </>
        )
    },
    () => true
)