/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";

interface PageProps {
    startingVerification: boolean;
    verifiedModal: boolean;
    setVerifiedModal: Dispatch<SetStateAction<boolean>>
    userDetailsId: string
    setStartingVerification: Dispatch<SetStateAction<boolean>>
}

export const VerificationModal: React.FC<PageProps> = ({
    startingVerification,
    verifiedModal,
    setVerifiedModal,
    userDetailsId,
    setStartingVerification
}) => {

    const startVerification = async () => {
        if (!userDetailsId) {
            toast.error('Failed to authenticate user. Please reload and try again.')
            setStartingVerification(false)
            return;
        }

        setStartingVerification(true);

        try {
            const res = await fetch("/api/didit/start", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    clerkId: userDetailsId,
                    returnUrl: window.location.href,
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to start verification");
            }

            const data = await res.json();

            if (data.url) {
                window.location.href = data.url;
            }
        } catch (err: any) {
            toast.error(err.message || "Could not start verification. Try again.");
            alert(err)
            console.error(err);
            setStartingVerification(false);
        }
    }

    return (
        <Dialog open={verifiedModal} onOpenChange={setVerifiedModal}>
            <DialogContent
                className="border border-white/10 bg-gradient-to-br from-black/95 via-black/90 to-black/95 backdrop-blur-xl shadow-[0_0_60px_rgba(0,255,80,0.2),0_0_120px_rgba(0,255,80,0.1)] rounded-3xl p-0 max-w-sm sm:max-w-md overflow-hidden w-[90%] max-h-[90dvh] overflow-y-hidden flex flex-col"
            >
                {/* ENHANCED GLOW EFFECTS */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[60%] bg-green-500/30 rounded-full blur-[100px]"
                    />
                    <div className="absolute bottom-[-30%] left-[-20%] w-[60%] h-[60%] bg-emerald-500/20 rounded-full blur-[100px]"
                    />
                </div>

                {/* GRID PATTERN OVERLAY */}
                <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }} />

                {/* CONTENT */}
                <div className="relative z-10 p-6 sm:p-8 overflow-y-auto scrollbar-thin flex-1">
                    {/* ICON HEADER */}
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl" />
                            <div className="relative bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-4 rounded-2xl border border-green-500/30">
                                <ShieldCheck className="w-10 h-10 text-green-400" strokeWidth={2} />
                            </div>
                            <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-green-400 animate-pulse" />
                        </div>
                    </div>

                    <DialogHeader className="relative z-10 text-center items-center">
                        <DialogTitle className="font-inter font-bold text-white text-2xl sm:text-3xl mb-2 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                            Get Verified
                        </DialogTitle>

                        <p className="text-white/60 text-sm font-instrument mb-6">
                            Unlock full creator access
                        </p>

                        <div className="mt-4 text-sm text-white/90 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-md border border-white/10 p-5 rounded-2xl font-instrument leading-relaxed">
                            <p className="text-white/70">
                                It takes <span className="text-green-400 font-semibold">less than a minute</span> to get verified and unlock full access to <span className="text-white font-medium">MarketBlack&apos;s</span> creator ecosystem.
                            </p>
                        </div>
                    </DialogHeader>

                    {/* BENEFITS LIST */}
                    <div className="mt-6 space-y-2">
                        {['Access premium features', 'Join verified creators', 'Boost your visibility'].map((benefit, i) => (
                            <div key={i} className="flex items-center gap-3 text-sm text-white/70 font-instrument">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(0,255,80,0.6)]" />
                                <span>{benefit}</span>
                            </div>
                        ))}
                    </div>

                    {/* BUTTONS */}
                    <div className="relative z-10 flex gap-3 items-center mt-8">
                        <DialogClose asChild>
                            <Button
                                variant="secondary"
                                className="flex-1 font-instrument font-semibold py-3 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-200 text-white/80 rounded-xl"
                                disabled={startingVerification}
                            >
                                Cancel
                            </Button>
                        </DialogClose>

                        <Button
                            className="flex-1 font-instrument font-semibold py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-[0_0_20px_rgba(0,255,100,0.3)] hover:shadow-[0_0_30px_rgba(0,255,100,0.4)] transition-all duration-200 text-white rounded-xl border border-green-500/20"
                            disabled={startingVerification}
                            onClick={startVerification}
                        >
                            {startingVerification ? (
                                <span className="inline-flex items-center gap-x-2">
                                    <Loader2 className="animate-spin w-4 h-4" />
                                    Processing
                                </span>
                            ) : (
                                "Start Verification"
                            )}
                        </Button>
                    </div>

                    {/* FOOTER NOTE */}
                    <p className="text-center text-xs text-white/80 mt-6 font-instrument">
                        Secure verification powered by Didit
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    )
}