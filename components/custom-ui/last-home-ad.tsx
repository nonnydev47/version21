'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Sparkles, TrendingUp, Users, Target, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { useUser } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import ModalSignUp from './modal-sign-up'
import { toast } from "sonner"
import Link from 'next/link'

export const LastHomeAd = () => {
    const { isSignedIn, isLoaded } = useUser()
    const [openSignUp, setOpenSignUp] = useState(false)
    const router = useRouter()

    return (
        <div className="py-16 bg-white px-4 xs:px-6 sm:px-8 md:px-12 lg:px-16">
            <div className="relative rounded-[40px] bg-black text-center text-white px-4 py-20 overflow-hidden max-w-7xl mx-auto">

                {/* Subtle background pattern */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                    <svg className="w-full h-full" preserveAspectRatio="none">
                        <defs>
                            <pattern id="circles" x="80" y="80" width="160" height="160" patternUnits="userSpaceOnUse">
                                <circle cx="80" cy="80" r="40" fill="none" stroke="#10b981" strokeWidth="1" />
                                <circle cx="80" cy="80" r="60" fill="none" stroke="#10b981" strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#circles)" />
                    </svg>
                </div>

                {/* Content stays on top */}
                <div className="relative z-10">
                    <span className="text-green-400 uppercase tracking-[0.3em] text-sm">
                        Start Today
                    </span>

                    <h2 className="mt-6 text-4xl xs:text-5xl lg:text-7xl font-bold tracking-tight">
                        Build your own
                        <br />
                        sales network.
                    </h2>

                    <p className="mt-6 text-lg text-neutral-400 max-w-2xl mx-auto">
                        Join vendors, promoters and shoppers already
                        using Circles to grow faster together.
                    </p>

                    <div className="mt-10">
                        <Link href={isSignedIn ? "/circles" : "/auth?mode=signup"}>
                            <Button
                                size="lg"
                                className="bg-green-500 hover:bg-green-600 text-white px-8"
                            >
                                {isSignedIn ? "Open Circles" : "Get Started"}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}