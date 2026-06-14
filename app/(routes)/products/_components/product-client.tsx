'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { ProductCardClient } from './product-card'
import {
    ArrowRight,
    BarChart3,
    Store,
    Users,
    Wallet,
} from 'lucide-react'
import { RootUser } from '@/lib/server/getUserCached'
import { GlobalStoreModal } from '@/components/custom-ui/global-free-store'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { StoreSuccessModal } from '@/components/custom-ui/store-success-modal'

type PageProps = {
    userDetails: RootUser | null;
}

export const ProductPageClient: React.FC<PageProps> = ({ userDetails }) => {
    const imageRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const rootUser = userDetails;

    const [processing, setProcessing] = useState(false);
    const [storeModal, setStoreModal] = useState(false);
    const [plan, setPlan] = useState<string>('');
    const [storeStatusModalOpen, setStoreStatusModalOpen] = useState(false);
    const { mutateRootUser } = {} as any
    const supabase = createClient();
    const [storeStatusMessage, setStoreStatusMessage] = useState('');

    const ctaState = useMemo(() => {
        if (!rootUser) return "Launch Store";

        if (rootUser.storeSubscriptionStatus?.toLowerCase() === "active") {
            return "Dashboard";
        }

        return "Launch Store";
    }, [rootUser]);

    const startPaystackCheckOut = useCallback(async () => {
        if (!userDetails) {
            toast.error('Please sign in first')
            return
        }

        setProcessing(true)

        try {
            const res = await fetch('/api/paystack/initiate-direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userDetails.email,
                    itemsTotal: 10500,
                    sellerId: 'MARKETBLACK',
                    buyerId: userDetails.id,
                    type: 'HUSTLER PLAN',
                    status: 'PENDING',
                    redirectTo: '/checkout/success',
                    userId: userDetails.id,
                }),
            })

            const data = await res.json()
            if (data?.authorization_url) {
                window.location.href = data?.authorization_url
            } else {
                toast.error('Failed to start checkout')
            }
        } catch (error) {
            console.error('Checkout error:', error)
            toast.error('Something went wrong')
        } finally {
            setProcessing(false)
        }
    }, [userDetails]);

    const launchCtaHandler = useCallback(async () => {
        if (!userDetails) {
            toast.error('Please sign in first')
            return
        }

        if (ctaState === "Dashboard") {
            router.push('/dashboard')
            return
        }
        else {
            setPlan('Hustler Plan')
            setStoreModal(true)
            return
        }
    }, []);

    const handleStoreModalClose = async () => {
        setStoreStatusModalOpen(false);

        if (!userDetails || !userDetails.id) {
            return;
        }

        try {

            const response = await fetch('/api/users/mark-modal-seen/store-success', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: userDetails.id }),
            });

            if (!response.ok) {
                throw new Error("Failed to update modal flag on server.");
            }

            setPlan('');
            setStoreModal(false);

            setStoreStatusMessage('Active');
        } catch (error) {
            console.error('Failed to mark modal as seen:', error);
        }
    };

    const scrollToFeatures = () => {
        const element = document.getElementById('features-section');
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    return (
        <>
            <style>
                {
                    `
                        .wu-divider {
                            height: 2px;
                            background: linear-gradient(90deg, #22c55e, #4ade80, transparent);
                        }

                        /* ── Background (static, no animation) */
                        .wu-bg-blob {
                            position: absolute;
                            border-radius: 50%;
                            filter: blur(80px);
                            pointer-events: none;
                        }
                    `
                }
            </style>

            <section className="relative pt-24 overflow-hidden bg-[#050505] pb-32 px-6 xs:px-7 500:px-10 sm:px-14 md:px-16 lg:px-18">
                {/* ── Background (static) */}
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

                {/* Background */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.08),transparent_35%)]" />

                <div className="absolute inset-0 opacity-[0.03]">
                    <div
                        className="w-full h-full"
                        style={{
                            backgroundImage:
                                'radial-gradient(circle,#ffffff 1px,transparent 1px)',
                            backgroundSize: '40px 40px',
                        }}
                    />
                </div>

                <div className="relative max-w-7xl mx-auto">

                    {/* HERO */}
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div
                            className={`transition-all duration-1000 lg:-translate-y-10`}
                        >
                            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] text-sm text-[#98fb98]">
                                Products Listing
                            </span>

                            <h1 className="mt-10 text-5xl md:text-7xl font-black tracking-tight text-white leading-[0.95] max-w-[400px]  flex flex-wrap">
                                <span>Build.</span>
                                <span className='text-green-500'>Sell.</span>
                                <span className='text-blue-500'>Scale.</span>
                            </h1>

                            <p className="mt-8 text-sm 500:text-base sm:text-xl text-gray-400 max-w-xl leading-relaxed">
                                Launch your storefront, grow your audience and manage your business from one platform.
                            </p>

                            <div className="flex flex-wrap gap-4 mt-6">
                                <button className="px-8 py-4 border border-transparent rounded-full bg-green-500 text-black font-semibold flex items-center gap-2 hover:border-amber-400 group"
                                    onClick={launchCtaHandler}
                                >
                                    {ctaState}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>


                                <button
                                    onClick={scrollToFeatures}
                                    className="px-8 py-4 rounded-full border text-white border-[#f5deb3] hover:border-green-500">
                                    Explore Features
                                </button>
                            </div>
                        </div>

                        {/* PRODUCT SHOWCASE */}
                        <div
                            ref={imageRef}
                            className={`transition-all duration-1000 delay-200`}
                        >
                            <div className="relative rounded-[36px] border border-white/10 bg-white/[0.03] backdrop-blur-xl overflow-hidden">

                                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

                                <div className="p-8">

                                    <div className="grid grid-cols-3 gap-4 mb-6">

                                        <div className="rounded-2xl bg-black/30 p-4 border border-white/5">
                                            <p className="text-gray-500 text-xs">
                                                Revenue
                                            </p>
                                            <h3 className="text-white font-bold text-lg">
                                                ₦2.4M
                                            </h3>
                                        </div>

                                        <div className="rounded-2xl bg-black/30 p-4 border border-white/5">
                                            <p className="text-gray-500 text-xs">
                                                Orders
                                            </p>
                                            <h3 className="text-white font-bold text-lg">
                                                384
                                            </h3>
                                        </div>

                                        <div className="rounded-2xl bg-black/30 p-4 border border-white/5">
                                            <p className="text-gray-500 text-xs">
                                                Visitors
                                            </p>
                                            <h3 className="text-white font-bold text-lg">
                                                12.8K
                                            </h3>
                                        </div>

                                    </div>

                                    <Image
                                        src="/assets/marketing/growCircle.png"
                                        alt="MarketBlack Dashboard"
                                        width={700}
                                        height={500}
                                        className="w-full object-contain"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* TRUST METRICS */}
                    <div className="grid md:grid-cols-4 gap-6 mt-28">

                        {[
                            {
                                number: '50K+',
                                label: 'Active Businesses',
                            },
                            {
                                number: '120K+',
                                label: 'Products Listed',
                            },
                            {
                                number: '₦2B+',
                                label: 'Sales Processed',
                            },
                            {
                                number: '99.9%',
                                label: 'Platform Uptime',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-3xl relative border border-white/10 bg-white/[0.02] p-8 overflow-hidden"
                            >
                                {/* green ambient blob */}
                                <div className="absolute -top-10 -right-10 w-10 h-10 bg-green-400/20 blur-3xl rounded-full pointer-events-none" />

                                <h3 className="text-2xl font-black text-white relative z-10">
                                    {item.number}
                                </h3>

                                <p className="text-gray-500 text-[0.9rem] mt-2 relative z-10">
                                    {item.label}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* ECOSYSTEM */}
                    <div className="mt-20" id="features-section">

                        <div className="max-w-3xl">
                            <span className="text-green-400 text-sm font-semibold uppercase tracking-[0.3em]">
                                Commerce Ecosystem
                            </span>

                            <h2 className="mt-6 text-4xl md:text-6xl font-black text-white">
                                Everything <span className="text-[#f5d192]">needed</span> to run a modern business.
                            </h2>
                        </div>

                        <div className="grid lg:grid-cols-4 gap-6 mt-16">

                            {[
                                {
                                    icon: Store,
                                    title: 'Storefront',
                                    desc: 'Create and manage your online store.',
                                },
                                {
                                    icon: BarChart3,
                                    title: 'Analytics',
                                    desc: 'Track customer behaviour and growth.',
                                },
                                {
                                    icon: Users,
                                    title: 'Community',
                                    desc: 'Build relationships through Circles.',
                                },
                                {
                                    icon: Wallet,
                                    title: 'Resources',
                                    desc: 'Access credits and business assets.',
                                },
                            ].map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8"
                                >
                                    <item.icon className="w-6 h-6 text-green-400" />

                                    <h3 className="mt-6 text-xl font-bold text-white">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-gray-400 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="wu-divider max-w-[120px] mx-auto mt-18" />

                    {/* PLANS */}
                    <div
                        className={`mt-24 transition-all duration-1000 `}
                    >
                        <div className="text-center mb-16">

                            <span className="text-green-400 uppercase text-sm tracking-[0.3em]">
                                Plans
                            </span>

                            <h2 className="mt-6 text-4xl md:text-6xl font-black text-white">
                                Choose your growth path
                            </h2>

                            <p className="mt-6 text-gray-400 max-w-2xl mx-auto">
                                Start with the Hustler Plan and upgrade when
                                your business needs more advanced insights,
                                automation, and team collaboration.
                            </p>
                        </div>

                        <ProductCardClient
                            userDetails={userDetails}
                            setStoreModal={setStoreModal}
                        />
                    </div>

                    {/* CTA */}
                    <div className="mt-24">

                        <div className="rounded-[40px] border border-white/10 bg-gradient-to-br from-green-950/20 via-black to-black p-6 sm:p-8">

                            <div className="max-w-3xl">

                                <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-white leading-none">
                                    Ready to <span className='text-blue-400'>build</span> your next business?
                                </h2>

                                <p className="mt-8 text-[0.9rem] sm:text-xl text-gray-400">
                                    Join thousands of entrepreneurs using
                                    MarketBlack to launch products, grow
                                    audiences, and generate revenue.
                                </p>

                                <button className="mt-10 px-8 py-4 rounded-full bg-green-500 text-black font-semibold">
                                    Get Started Today
                                </button>
                            </div>

                        </div>

                    </div>

                </div>
            </section>

            {userDetails?.id && (
                <GlobalStoreModal
                    setProcessing={setProcessing}
                    setStoreModal={setStoreModal}
                    storeModal={storeModal}
                    setPlan={setPlan}
                    userDetails={userDetails}
                    processing={processing}
                    setStoreStatusModalOpen={setStoreStatusModalOpen}
                    setStoreStatusMessage={setStoreStatusMessage}
                    plan={plan}
                    page="product-card"
                    startPaystackCheckOut={startPaystackCheckOut}
                />
            )}

            {storeStatusModalOpen && (
                <StoreSuccessModal
                    storeStatusModalOpen={storeStatusModalOpen}
                    setStoreStatusModalOpen={handleStoreModalClose}
                    storeStatusMessage={storeStatusMessage}
                />
            )}
        </>
    )
}