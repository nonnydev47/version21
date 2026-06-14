/* eslint-disable @typescript-eslint/no-explicit-any */

'use client'

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ChevronDown, Loader2, Sparkles, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Dispatch, SetStateAction, useState } from "react";
import { RootUser } from "@/lib/server/getUserCached";
import { mutate, MutatorOptions } from "swr";
import { useRouter } from "next/navigation";

interface PageProps {
    setStoreModal: Dispatch<SetStateAction<boolean>>;
    storeModal: boolean;
    setPlan: Dispatch<SetStateAction<string>>
    processing: boolean;
    plan: string;
    startPaystackCheckOut: () => Promise<void>
    setProcessing: Dispatch<SetStateAction<boolean>>
    userDetails: RootUser | null;
    page?: string;
    setStoreStatusModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setStoreStatusMessage: React.Dispatch<React.SetStateAction<string>>;
    mutateRootUser?: (data?: RootUser | Promise<RootUser | null> | null | undefined, options?: boolean | MutatorOptions<RootUser | null>) => Promise<RootUser | null | undefined>
}

export const GlobalStoreModal: React.FC<PageProps> = ({
    setStoreModal,
    storeModal,
    setPlan,
    processing,
    plan,
    page,
    startPaystackCheckOut,
    setProcessing,
    userDetails,
    setStoreStatusModalOpen,
    setStoreStatusMessage,
}) => {

    const [storeStatus, setStoreStatus] = useState(false);
    const router = useRouter();

    const startFreeCheckout = async () => {
        if (!userDetails) {
            toast.error("User details not found. Please try again.");
            return;
        }

        setProcessing(true);
        try {
            const response = await fetch('/api/users/create-store', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    buyerId: userDetails.id,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create your free store.");
            }

            await fetch(`/api/revalidate?tag=rootUser-${userDetails.id}`);

            router.refresh()

            setPlan("");
            toast.success("Your free store has been activated!");
            setStoreModal(false);
            setStoreStatusMessage("Active");
            setStoreStatus(true);
            setStoreStatusModalOpen(true);

        } catch (error: any) {
            toast.error(error.message || "Something went wrong.");
        } finally {
            setProcessing(false);
        }
    }

    const handleOpenChange = (open: boolean) => {
        // Prevent closing if on dashboard page and store not yet created
        if (page === "dashboard" && !open && !storeStatus) {
            toast.error("Please select a plan to continue");
            return;
        }

        setStoreModal(open);
        if (!open) {
            setPlan("");
        }
    };

    const handleCloseAttempt = () => {
        // Prevent closing if on dashboard page and store not yet created
        if (page === "dashboard" && !storeStatus) {
            toast.error("Please select a plan to continue");
            return;
        }

        setStoreModal(false);
        setTimeout(() => {
            setPlan("");
        }, 400);
    };

    return (
        <Dialog
            open={storeModal}
            onOpenChange={handleOpenChange}
        >
            <DialogContent
                onInteractOutside={(e) => {
                    if (page === 'dashboard' && !storeStatus) {
                        e.preventDefault()
                        toast.error('Please select a plan to continue')
                    } else {
                        e.preventDefault()
                    }
                }}
                className="max-w-md max-h-[93dvh] overflow-hidden rounded border border-white/10 bg-gradient-to-br from-black via-zinc-950 to-black p-0 backdrop-blur-sm"
            >
                {/* subtle background glow */}
                <div className="absolute top-0 right-0 h-64 w-64 rounded bg-green-500/5 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 left-0 h-40 w-40 rounded bg-emerald-500/5 blur-3xl pointer-events-none" />

                {(page !== 'dashboard' || storeStatus) && (
                    <DialogClose
                        className="absolute right-4 top-4 z-50"
                        asChild
                    >
                        <button className="text-gray-500 hover:text-white transition-colors">
                            <X className="h-4 w-4" />
                        </button>
                    </DialogClose>
                )}

                <div className="relative z-10 p-8 overflow-y-auto max-h-[95dvh]">
                    {/* Top Accent */}
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-green-500/40 to-transparent" />

                    {/* Header */}
                    <DialogHeader className="space-y-5">
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1">
                            <span className="h-2 w-2 rounded-full bg-green-400" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-green-400">
                                Store Activation
                            </span>
                        </div>

                        <div>
                            <DialogTitle className="text-3xl font-black tracking-tight text-white">
                                Launch your store
                            </DialogTitle>

                            <p className="mt-3 text-sm leading-relaxed text-gray-400">
                                Activate your storefront instantly and start selling on
                                Market Black.
                            </p>
                        </div>

                        {/* Plan Card */}
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs uppercase tracking-widest text-gray-500">
                                        Selected Plan
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-white">
                                        Hustler Plan
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="line-through text-sm text-gray-500">
                                        ₦10,500
                                    </p>

                                    <p className="text-xl font-black text-green-400">
                                        FREE
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 h-px bg-gradient-to-r from-green-500/20 via-white/5 to-transparent" />

                            <div className="mt-5">
                                <Select
                                    value={plan}
                                    onValueChange={(val) => {
                                        if (val === 'Pro Plan') {
                                            toast.error('Currently in development')
                                            return
                                        }

                                        setPlan(val)
                                    }}
                                >
                                    <SelectTrigger className="h-12 border-white/10 bg-white/[0.03] text-white">
                                        <SelectValue placeholder="Select plan" />
                                        <ChevronDown className="h-4 w-4 text-gray-400" />
                                    </SelectTrigger>

                                    <SelectContent className="border-white/10 bg-zinc-950">
                                        <SelectItem value="Hustler Plan">
                                            Hustler Plan
                                        </SelectItem>

                                        <SelectItem
                                            value="Pro Plan"
                                            className="opacity-50"
                                        >
                                            Pro Plan (Coming Soon)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Benefits */}
                    <div className="mt-6 space-y-3">
                        {[
                            'Instant storefront activation',
                            'Sell unlimited products',
                            'Built-in payment processing',
                            'Access to analytics and resources',
                        ].map((item) => (
                            <div
                                key={item}
                                className="flex items-center gap-3"
                            >
                                <div className="h-2 w-2 rounded-full bg-green-400" />
                                <p className="text-sm text-gray-300">
                                    {item}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* CTA */}
                    <div className="mt-8 flex gap-3">
                        {(page !== 'dashboard' || storeStatus) ? (
                            <DialogClose asChild>
                                <Button
                                    variant="secondary"
                                    className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] text-white hover:bg-white/[0.06]"
                                    onClick={handleCloseAttempt}
                                >
                                    Cancel
                                </Button>
                            </DialogClose>
                        ) : (
                            <Button
                                variant="secondary"
                                className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] text-white"
                                onClick={() =>
                                    toast.error(
                                        'Please select a plan to continue'
                                    )
                                }
                            >
                                Cancel
                            </Button>
                        )}

                        <Button
                            className="flex-1 rounded-xl bg-green-500 text-black hover:bg-green-400 shadow-[0_0_30px_rgba(34,197,94,0.25)]"
                            onClick={startFreeCheckout}
                            disabled={plan !== 'Hustler Plan'}
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Activating...
                                </>
                            ) : (
                                'Activate Store'
                            )}
                        </Button>
                    </div>

                    <p className="mt-4 text-center text-xs text-gray-500">
                        No credit card required • Instant setup
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    )
}