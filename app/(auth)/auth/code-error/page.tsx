"use client"

import Link from "next/link";
import Image from "next/image";
import { ShieldAlert, ArrowRight, RefreshCw, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
    return (
        <div className="fixed inset-0 z-[100] flex flex-col md:flex-row bg-white overflow-hidden">

            {/* LEFT SIDE: VISUAL BRANDING ENGINE */}
            <div className="relative hidden md:flex md:w-1/2 bg-[#0a0a0a] items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/assets/marketing/circlesAd1.png"
                        alt="MarketBlack Ecosystem"
                        fill
                        className="object-cover opacity-40 transition-transform duration-1000"
                        priority
                    />
                    <div className="absolute inset-0 bg-black/60" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
                </div>

                <div className="relative z-10 max-w-md text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-red-950/30 border border-red-500/30 backdrop-blur-md mb-8 shadow-2xl group">
                        <ShieldAlert className="w-10 h-10 text-red-500 transition-transform group-hover:scale-110" strokeWidth={1.5} />
                    </div>

                    <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-[0.9] mb-6 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
                        Security <br />
                        <span className="text-red-500 drop-shadow-[0_0_25px_rgba(239,68,68,0.4)]">
                            Link Expired.
                        </span>
                    </h1>

                    <p className="text-gray-400 text-sm font-medium leading-relaxed tracking-wide opacity-90">
                        The verification token provided is invalid, corrupted, or has already been consumed by a previous security handshake.
                    </p>
                </div>

                <div className="absolute bottom-10 left-10 flex items-center gap-2 z-10">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">
                        MarketBlack Security System
                    </span>
                </div>
            </div>

            {/* RIGHT SIDE: INTERACTION LAYER */}
            <div className="md:flex-1 md:flex md:flex-col md:items-center md:justify-center p-8 relative overflow-y-auto bg-gray-50/50">
                <div className="w-full max-w-112.5 md:max-w-120 mx-auto space-y-8">

                    <div className="space-y-3 text-center md:text-left">
                        <div className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-50 text-red-500 mb-2">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <h2 className="text-3xl font-black text-black tracking-normal uppercase leading-none">
                            Verification Failed
                        </h2>
                        <p className="text-gray-600 text-xs font-medium uppercase tracking-widest">
                            Error Code: AUTH_LINK_MALFORMED
                        </p>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 shadow-sm">
                        <div className="flex gap-3">
                            <HelpCircle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Why did this happen?</h4>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Supabase auth codes expire after 5 minutes, can only be used once, or break if the link formatting is stripped by aggressive email client filters.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Link href="/auth?mode=signup" className="block w-full">
                            <Button
                                className="w-full h-15 rounded-2xl bg-[#0a0a0a] hover:bg-black text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Restart Registration
                            </Button>
                        </Link>

                        <Link href="/" className="block w-full">
                            <Button
                                variant="outline"
                                className="w-full h-15 rounded-2xl border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                Return to Frontpage
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}