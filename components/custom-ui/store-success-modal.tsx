'use client'

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Dispatch, SetStateAction } from "react";
import { CheckCircle2, Sparkles, PartyPopper } from "lucide-react";

interface PageProps {
    storeStatusModalOpen: boolean;
    setStoreStatusModalOpen: Dispatch<SetStateAction<boolean>>;
    storeStatusMessage: string;
}

export const StoreSuccessModal: React.FC<PageProps> = ({
    storeStatusModalOpen,
    setStoreStatusModalOpen,
    storeStatusMessage,
}) => {
    return (
        <Dialog open={storeStatusModalOpen} onOpenChange={setStoreStatusModalOpen}>
            <DialogContent
                className="border border-emerald-500/20 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30 backdrop-blur-xl shadow-[0_0_60px_rgba(16,185,129,0.25)] rounded-3xl p-0 max-w-sm sm:max-w-md overflow-hidden w-[95%]"
                showCloseButton={false}
            >
                {/* ANIMATED GRADIENT BACKGROUND */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[50%] bg-gradient-to-br from-emerald-500/30 to-teal-500/20 rounded-full blur-[100px] animate-pulse" />
                    <div className="absolute bottom-[-30%] left-[-20%] w-[50%] h-[40%] bg-gradient-to-tr from-green-500/20 to-emerald-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />

                    {/* FLOATING SPARKLES */}
                    <Sparkles className="absolute top-[15%] right-[20%] w-5 h-5 text-emerald-400/40 animate-pulse" style={{ animationDelay: '0.3s' }} />
                    <Sparkles className="absolute top-[60%] left-[15%] w-4 h-4 text-teal-400/30 animate-pulse" style={{ animationDelay: '0.7s' }} />
                    <Sparkles className="absolute bottom-[25%] right-[30%] w-3 h-3 text-green-400/40 animate-pulse" style={{ animationDelay: '1.2s' }} />
                </div>

                {/* CONTENT WRAPPER */}
                <div className="relative z-10 p-6 sm:p-8">
                    <DialogHeader className="space-y-4">
                        {/* SUCCESS ICON WITH CELEBRATION */}
                        <div className="flex justify-center mb-2">
                            <div className="relative">
                                {/* PULSING GLOW RINGS */}
                                <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-xl animate-ping" />
                                <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl animate-pulse" />

                                {/* SUCCESS ICON */}
                                <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full p-5 shadow-2xl shadow-emerald-500/50 animate-in zoom-in duration-500">
                                    <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
                                </div>

                                {/* PARTY POPPER */}
                                <div className="absolute -top-2 -right-2 animate-in zoom-in duration-700" style={{ animationDelay: '0.3s' }}>
                                    <PartyPopper className="w-8 h-8 text-yellow-400 drop-shadow-lg" />
                                </div>
                            </div>
                        </div>

                        <DialogTitle className="font-inter font-extrabold text-white text-center text-3xl mb-2 bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent animate-in slide-in-from-bottom duration-500">
                            Store Status
                        </DialogTitle>

                        {/* STATUS MESSAGE CARD */}
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.2s' }}>
                            <p className="text-white/90 text-center font-instrument text-base leading-relaxed">
                                {storeStatusMessage}
                            </p>
                        </div>

                        {/* SUCCESS INDICATORS */}
                        <div className="flex justify-center gap-2 pt-2 animate-in fade-in duration-700" style={{ animationDelay: '0.4s' }}>
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <div className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                            <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
                        </div>
                    </DialogHeader>

                    {/* ACTION BUTTON */}
                    <div className="mt-8 flex justify-center animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.3s' }}>
                        <Button
                            onClick={() => setStoreStatusModalOpen(false)}
                            className="font-instrument font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-10 py-6 text-base shadow-lg shadow-emerald-500/30 border-0 transition-all duration-200 hover:scale-105 hover:shadow-emerald-500/50 rounded-xl"
                        >
                            Continue
                        </Button>
                    </div>

                    {/* FOOTER SPARKLE */}
                    <div className="flex justify-center items-center gap-2 mt-6 animate-in fade-in duration-700" style={{ animationDelay: '0.5s' }}>
                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                        <Sparkles className="w-4 h-4 text-emerald-400/60 animate-pulse" />
                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}