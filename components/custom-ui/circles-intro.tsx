"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    ArrowRight,
    Store,
    Users,
    ShoppingBag,
    ShieldCheck,
    TrendingUp,
    Zap,
} from "lucide-react";
import { useUser } from "@/hooks/use-auth";

function BentoGrid() {
    const cards = [
        {
            title: "Trust built into every transaction",
            description: "Verified vendors, transparent payouts, order tracking and accountability from start to finish.",
            icon: ShieldCheck,
            colSpan: "lg:col-span-2",
            bg: "bg-black",
            image: "/assets/marketing/build-trust.png"
        },
        {
            title: "Earn Daily",
            description: "Promote products and build recurring income through real sales.",
            icon: TrendingUp,
            colSpan: "lg:col-span-1",
            bg: "bg-neutral-900",
            image: "/assets/marketing/circlesAd1.png"
        },
        {
            title: "Designed for social commerce",
            description: "Traditional ecommerce relies on ads. Circles relies on relationships, referrals and trust.",
            icon: ShoppingBag,
            colSpan: "lg:col-span-2",
            bg: "bg-neutral-950",
            image: "/assets/marketing/growCircle.png"
        },
        {
            title: "Wider Reach, Faster Sales",
            description: "Expand you reach and turn your communities into powerful revenue channels.",
            icon: Zap,
            colSpan: "lg:col-span-1",
            bg: "bg-neutral-900",
            image: "/assets/marketing/earn.png"
        }
    ];

    return (
        <div className="py-16 pb-24">
            <div className="text-center max-w-2xl mx-auto mb-16">
                <h2 className="text-4xl font-extrabold text-black mb-4">
                    Built for every role in Circles
                </h2>
                <p className="text-lg text-neutral-600">
                    Whether you're selling, promoting, or shopping — everything is designed for growth
                </p>
            </div>

            <div className="grid  lg:grid-cols-3 gap-6 auto-rows-max">
                {cards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={idx}
                            className={`${card.colSpan} group relative rounded-2xl overflow-hidden min-h-[360px] ${card.bg} hover:shadow-lg transition-shadow duration-300`}
                        >
                            <img
                                src={card.image}
                                alt={card.title}
                                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                            <div className="relative z-10 p-8 h-full flex flex-col justify-end text-white">
                                {Icon && (
                                    <div className="inline-flex w-fit p-2 rounded-lg bg-green-500/20 border border-green-500/40 mb-4">
                                        <Icon className="w-6 h-6 text-green-400" />
                                    </div>
                                )}
                                <h3 className="text-2xl lg:text-3xl font-bold mb-3 leading-tight">
                                    {card.title}
                                </h3>
                                <p className="text-sm lg:text-base text-neutral-200">
                                    {card.description}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function CirclesIntro() {
    const { isSignedIn } = useUser();

    return (
        <section className="relative overflow-hidden bg-white">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-green-500/5 rounded-full blur-3xl" />
            </div>

            <div className="relative max-w-7xl mx-auto px-3 375:px-4 xs:px-5 500:px-8 sm:px-10 md:px-12 lg:px-16">

                {/* STATS */}
                <div className="py-12 sm:py-16 border-b border-neutral-200 flex justify-center mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">

                        {[
                            ["2.4K+", "Active Vendors"],
                            ["18K+", "Completed Sales"],
                            ["<24h", "Average Payout"],
                            ["100%", "Transparent Tracking"],
                        ].map(([value, label]) => (
                            <div key={label} className="text-center">
                                <h3 className="text-3xl xs:text-4xl lg:text-6xl font-bold tracking-tight">
                                    {value}
                                </h3>

                                <p className="mt-3 text-neutral-500 text-sm uppercase tracking-widest">
                                    {label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ECOSYSTEM */}
                <div className="py-8 xs:py-12">

                    <div className="text-center max-w-4xl mx-auto mb-20">
                        <span className="text-green-600 font-semibold tracking-widest uppercase">
                            How Circles Works
                        </span>

                        <h2 className="mt-4 text-4xl lg:text-6xl font-bold tracking-tight text-black">
                            Commerce powered by people.
                        </h2>

                        <p className="mt-6 text-lg text-neutral-600">
                            Vendors create products. Promoters share them.
                            Shoppers buy with confidence.
                            Everyone earns from real transactions.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">

                        {/* Vendor */}

                        <div className="group p-10 rounded-3xl border border-neutral-200 bg-white hover:shadow-2xl transition-all duration-500">
                            <Store className="w-10 h-10 text-green-600" />

                            <h3 className="mt-6 text-2xl font-bold">
                                Vendors
                            </h3>

                            <p className="mt-4 text-neutral-600 leading-relaxed">
                                List products, manage orders and reach a network
                                of motivated promoters ready to sell.
                            </p>
                        </div>

                        {/* Promoters */}

                        <div className="group p-10 rounded-3xl border border-neutral-200 bg-white hover:shadow-2xl transition-all duration-500">
                            <Users className="w-10 h-10 text-green-600" />

                            <h3 className="mt-6 text-2xl font-bold">
                                Promoters
                            </h3>

                            <p className="mt-4 text-neutral-600 leading-relaxed">
                                Share products you believe in and earn commissions
                                every time a sale is completed.
                            </p>
                        </div>

                        {/* Shoppers */}

                        <div className="group p-10 rounded-3xl border border-neutral-200 bg-white hover:shadow-2xl transition-all duration-500">
                            <ShoppingBag className="w-10 h-10 text-green-600" />

                            <h3 className="mt-6 text-2xl font-bold">
                                Shoppers
                            </h3>

                            <p className="mt-4 text-neutral-600 leading-relaxed">
                                Buy from trusted vendors, discover quality products
                                and interact with real communities.
                            </p>
                        </div>

                    </div>
                </div>

                {/* BENTO GRID */}
                <BentoGrid />
            </div>
        </section>
    );
}