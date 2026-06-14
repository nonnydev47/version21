/* components/custom-ui/verification-modal.tsx */
"use client";

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";

interface VerificationModalProps {
    startingVerification: boolean;
    verifiedModal: boolean;
    setVerifiedModal: Dispatch<SetStateAction<boolean>>;
    userDetailsId: string;
    setStartingVerification: Dispatch<SetStateAction<boolean>>;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
    startingVerification,
    verifiedModal,
    setVerifiedModal,
    userDetailsId,
    setStartingVerification,
}) => {
    const startVerification = async () => {
        if (!userDetailsId) {
            toast.error("Failed to authenticate user. Please reload and try again.");
            setStartingVerification(false);
            return;
        }

        setStartingVerification(true);

        try {
            const res = await fetch("/api/didit/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: userDetailsId,
                    returnUrl: window.location.href,
                }),
            });

            if (!res.ok) throw new Error("Failed to start verification");

            const data = await res.json();
            if (data.url) window.location.href = data.url;
        } catch (err: any) {
            toast.error(err?.message || "Could not start verification. Try again.");
            console.error(err);
            setStartingVerification(false);
        }
    };

    return (
        <Dialog open={verifiedModal} onOpenChange={setVerifiedModal}>
            <DialogContent className="w-[min(560px,92vw)] max-h-[97vh] max-w-2xl overflow-hidden rounded border border-white/10 bg-slate-950/95 p-0 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
                <div className="relative overflow-hidden bg-slate-950">
                    <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-emerald-500/15 via-transparent to-sky-500/10" />
                    <div className="relative px-8 pt-8 pb-6">
                        <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/15 to-sky-500/10 ring-1 ring-white/10">
                            <ShieldCheck className="h-8 w-8 text-emerald-300" />
                        </div>

                        <DialogHeader className="relative z-10 text-white">
                            <DialogTitle className="text-3xl font-semibold tracking-tight">
                                Get Verified
                            </DialogTitle>
                        </DialogHeader>
                    </div>

                    <div className="space-y-5 px-8 pb-8 max-h-[70dvh] overflow-y-auto">
                        <p className="max-w-xl text-sm leading-6 text-slate-300">
                            Complete verification to unlock creator tools, earn trust, and access premium features on MarketBlack.
                        </p>
                        <div className="rounded border border-white/10 bg-white/5 p-6">
                            <p className="text-sm leading-6 text-slate-300">
                                Verification takes less than a minute. You’ll be redirected securely to Didit, then returned to continue your journey.
                            </p>

                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                {[
                                    "Verified creator badge",
                                    "Premium feature access",
                                    "24/7 Priority support",
                                ].map((label) => (
                                    <div key={label} className="rounded-lg border border-white/10 bg-slate-900/80 p-4">
                                        <p className="text-xs font-medium text-white text-center">{label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <DialogClose asChild>
                                <Button
                                    variant="secondary"
                                    className="flex-1 rounded-xl border border-white/10 bg-slate-900/90 hover:bg-slate-900/70 text-slate-200 h-12"
                                >
                                    Cancel
                                </Button>
                            </DialogClose>

                            <Button
                                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-[0_20px_60px_rgba(16,185,129,0.18)] hover:from-emerald-500/80 hover:to-sky-600"
                                onClick={startVerification}
                                disabled={startingVerification}
                            >
                                {startingVerification ? (
                                    <span className="inline-flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Starting verification
                                    </span>
                                ) : (
                                    "Start verification"
                                )}
                            </Button>
                        </div>

                        <p className="text-center text-xs leading-5 text-slate-500">
                            Secure verification powered by Didit. Your information stays private and is only used for identity confirmation.
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};