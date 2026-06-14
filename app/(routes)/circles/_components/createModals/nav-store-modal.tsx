/* eslint-disable @typescript-eslint/no-explicit-any */

'use client'

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ChevronDown, Loader2, Sparkles, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Dispatch, SetStateAction } from "react";
import { useRootUser } from "@/hooks/useRootUser";

interface PageProps {
    setStoreModal: Dispatch<SetStateAction<boolean>>;
    storeModal: boolean;
    setPlan: Dispatch<SetStateAction<string>>
    processing: boolean;
    plan: string;
    startPaystackCheckOut: () => Promise<void>
    setProcessing: Dispatch<SetStateAction<boolean>>
}

export const NavStoreModal: React.FC<PageProps> = ({
    setStoreModal,
    storeModal,
    setPlan,
    processing,
    plan,
    startPaystackCheckOut,
    setProcessing
}) => {
    const { rootUser: userDetails, mutateRootUser: mutateUserDetails } = useRootUser();

    const startFreeCheckout = async () => {
        if (!userDetails) {
            toast.error("User details not found. Please try again.");
            return;
        }

        setProcessing(true);
        try {
            const response = await fetch('/api/create-free-store', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    buyerId: userDetails.id,
                    clerkId: userDetails.clerkId,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create your free store.");
            }

            await mutateUserDetails(); // Re-fetch user details to update UI
            toast.success("Your free store has been activated!");
            setStoreModal(false);

        } catch (error: any) {
            toast.error(error.message || "Something went wrong.");
        } finally {
            setProcessing(false);
        }
    }
    return (
        <Dialog
            open={storeModal}
            onOpenChange={(open) => {
                setStoreModal(open);
                if (!open) {
                    setPlan("");
                }
            }}
        >
            <DialogContent
                onInteractOutside={(e) => e.preventDefault()}
                className="border border-emerald-500/20 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30 backdrop-blur-xl shadow-[0_0_60px_rgba(16,185,129,0.25)] rounded-3xl p-0 animate-in fade-in zoom-in duration-300 max-w-sm sm:max-w-md overflow-hidden"
            >
                {/* ANIMATED GRADIENT BACKGROUND */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[50%] bg-gradient-to-br from-emerald-500/30 to-teal-500/20 rounded-full blur-[100px] animate-pulse" />
                    <div className="absolute bottom-[-30%] left-[-20%] w-[50%] h-[40%] bg-gradient-to-tr from-green-500/20 to-emerald-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
                </div>

                {/* CONTENT WRAPPER */}
                <div className="relative z-10 p-6 sm:p-8">
                    <DialogHeader className="space-y-4 mb-6">
                        {/* GIFT ICON WITH GLOW */}
                        <div className="flex justify-center mb-2">
                            <div className="relative">
                                <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-xl animate-pulse" />
                                <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full p-4 shadow-lg shadow-emerald-500/50">
                                    <Gift className="w-8 h-8 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                        </div>

                        <DialogTitle className='font-extrabold font-inter text-center text-3xl bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent animate-pulse'>
                            Launch Your Store
                        </DialogTitle>

                        {/* FREE BADGE */}
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 rounded-full px-6 py-2 backdrop-blur-sm">
                                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                                <span className="text-sm font-bold font-instrument text-emerald-300 tracking-wide">
                                    100% FREE
                                </span>
                                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
                            </div>
                        </div>

                        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-5 space-y-4">
                            <p className='text-sm text-white/90 font-medium font-instrument text-center leading-relaxed'>
                                We&apos;re excited to offer our store services completely free!
                                <span className="block mt-2 text-emerald-400 font-semibold">
                                    Start selling today with zero costs.
                                </span>
                            </p>

                            <Select
                                value={plan}
                                onValueChange={(val) => {
                                    if (val === "Pro Plan") {
                                        toast.error("Currently in development");
                                        return;
                                    }
                                    setPlan(val);
                                }}
                            >
                                <SelectTrigger className="w-full bg-white/10 border-white/20 text-white/80! hover:bg-white/15 transition-all duration-200 backdrop-blur-sm">
                                    <SelectValue placeholder="Select Your Free Plan" className="text-white!" />
                                    <ChevronDown className="size-4 text-white" />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-emerald-500/30">
                                    <SelectItem value="Hustler Plan" className="text-white! hover:bg-emerald-500/20! focus:bg-emerald-500/20! focus:text-white!">
                                        <div className="flex items-center gap-x-3">
                                            <span>Hustler Plan</span>
                                            <div className="flex items-center gap-x-1.5">
                                                <span className="line-through text-white/50 text-xs">₦10,500</span>
                                                <span className="text-emerald-400 font-bold text-sm">Free!</span>
                                            </div>
                                        </div>
                                    </SelectItem>
                                    <SelectItem
                                        value="Pro Plan"
                                        className='opacity-50 text-white/50'
                                    >
                                        Pro Plan (Coming Soon)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </DialogHeader>

                    {/* ACTION BUTTONS */}
                    <div className='flex justify-between gap-4 items-center mt-6'>
                        <DialogClose asChild>
                            <Button
                                variant={'secondary'}
                                className='flex-1 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-instrument font-semibold backdrop-blur-sm transition-all duration-200'
                                onClick={() => {
                                    setTimeout(() => {
                                        setPlan("");
                                    }, 400);
                                }}
                            >
                                Cancel
                            </Button>
                        </DialogClose>

                        <Button
                            className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-instrument font-bold shadow-lg shadow-emerald-500/30 border-0 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed'
                            onClick={startFreeCheckout}
                            disabled={plan !== 'Hustler Plan'}
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Activating...
                                </>
                            ) : (
                                "Get Started"
                            )}
                        </Button>


                    </div>

                    {/* FOOTER NOTE */}
                    <p className="text-center text-xs text-white/70 mt-4 font-instrument">
                        No credit card required • Instant activation
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    )
}