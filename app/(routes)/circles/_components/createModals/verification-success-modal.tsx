import { Dialog, DialogContent, DialogHeader, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertCircle, Loader } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PageProps {
    statusModalOpen: boolean;
    setStatusModalOpen: (isOpen: boolean) => Promise<void>
    statusMessage: string;
    page?: string;
    userDetailsId?: string;
}

export const VerificationSuccessModal: React.FC<PageProps> = ({
    statusModalOpen,
    setStatusModalOpen,
    statusMessage,
    page,
    userDetailsId
}) => {
    // Determine status type based on message content
    const isSuccess = statusMessage.toLowerCase().includes('success') ||
        statusMessage.toLowerCase().includes('verified') ||
        statusMessage.toLowerCase().includes('complete');
    const isError = statusMessage.toLowerCase().includes('error') ||
        statusMessage.toLowerCase().includes('failed');

    const [startingVerification, setStartingVerification] = useState(false);

    const statusConfig = isSuccess
        ? {
            icon: CheckCircle2,
            color: 'green',
            glowColor: 'rgba(0,255,80,',
            title: 'Verification Complete',
            bgGradient: 'from-green-500/30 to-emerald-500/20',
            status: statusMessage
        }
        : isError
            ? {
                icon: XCircle,
                color: 'red',
                glowColor: 'rgba(255,50,50,',
                title: 'Verification Failed',
                bgGradient: 'from-red-500/30 to-rose-500/20',
                status: statusMessage
            }
            : {
                icon: AlertCircle,
                color: 'yellow',
                glowColor: 'rgba(255,200,0,',
                title: 'Continue Verification',
                bgGradient: 'from-yellow-500/30 to-amber-500/20',
                status: statusMessage
            };

    const Icon = statusConfig.icon;

    const handleClose = () => {
        setStatusModalOpen(false);
    }

    const startVerification = async () => {
        if (!userDetailsId) {
            toast.error('Failed to authenticate user. Please reload and try again.')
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
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            toast.error(err.message || "Could not start verification. Try again.");
            alert(err)
            console.error(err);
            setStartingVerification(false);
        }
    }

    const pendingState = !isError && !isSuccess

    return (
        <Dialog open={statusModalOpen} onOpenChange={setStatusModalOpen}>
            <DialogOverlay className="bg-black/40 backdrop-blur-sm fixed inset-0 z-700" />
            <DialogContent
                className="border border-white/10 bg-gradient-to-br from-black/95 via-black/90 to-black/95 backdrop-blur-xl shadow-[0_0_60px_rgba(0,255,80,0.2),0_0_120px_rgba(0,255,80,0.1)] rounded-3xl p-0 max-w-sm sm:max-w-md overflow-hidden max-h-[90dvh] w-[90%] flex flex-col"
            >
                {/* ENHANCED GLOW EFFECTS */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div
                        className={`absolute top-[-30%] right-[-20%] w-[60%] h-[60%] bg-gradient-to-br ${statusConfig.bgGradient} rounded-full blur-[100px]`}
                    />
                    <div
                        className={`absolute bottom-[-30%] left-[-20%] w-[60%] h-[60%] bg-gradient-to-br ${statusConfig.bgGradient} opacity-60 rounded-full blur-[100px]`}
                    />
                </div>

                {/* GRID PATTERN OVERLAY */}
                <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}
                />

                {/* CONTENT */}
                <div className="relative z-10 p-6 sm:p-8 flex-1 overflow-y-auto scrollbar-thin">
                    {/* ICON HEADER */}
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className={`absolute inset-0 bg-${statusConfig.color}-500/20 rounded-full blur-xl`} />
                            <div className={`relative bg-gradient-to-br from-${statusConfig.color}-500/20 to-${statusConfig.color}-600/20 p-4 rounded-2xl border border-${statusConfig.color}-500/30 animate-in zoom-in duration-500`}>
                                <Icon className={`w-12 h-12 text-${statusConfig.color}-400`} strokeWidth={2} />
                            </div>
                            {isSuccess && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-2 border-black animate-in zoom-in duration-300 delay-200" />
                            )}
                        </div>
                    </div>

                    <DialogHeader className="relative z-10 text-center ">
                        <DialogTitle className="font-inter font-bold text-white text-2xl sm:text-3xl mb-2 bg-gradient-to-r from-white text-center to-white/80 bg-clip-text text-transparent">
                            {statusConfig.title}
                        </DialogTitle>

                        <div className={cn("mt-4 text-sm text-white/90 bg-gradient-to-br backdrop-blur-md border border-white/10 p-5 rounded-2xl font-instrument leading-relaxed text-center capitalize", pendingState ? 'from-green-500 to-green-500/[0.5] cursor-pointer hover:to-green-500/[0.8]' : 'from-white/5 to-white/[0.02]')}>
                            {(isSuccess || isError) ? <p className="text-white/80">
                                {statusConfig.status}
                            </p> : (
                                <button onClick={startVerification} className="w-full h-full flex justify-center border-none">
                                    {startingVerification ? <Loader className='animate-spin' /> : 'Continue'}
                                </button>
                            )}
                        </div>
                    </DialogHeader>

                    {/* STATUS INDICATOR */}
                    {isSuccess && (
                        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-green-400 font-instrument">
                            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(0,255,80,0.6)]" />
                            <span>Successfully verified</span>
                        </div>
                    )}

                    {/* BUTTON */}
                    <div className="mt-8 flex justify-center">
                        <Button
                            onClick={() => handleClose()}
                            className={`font-instrument font-semibold px-8 py-3 ${isSuccess
                                ? 'bg-gradient-to-r from-green-600 to-emerald-600'
                                : isError
                                    ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:to-rose-700'
                                    : 'bg-gradient-to-r from-yellow-600 to-amber-600 hover:to-amber-700'
                                } transition-all duration-200 text-white rounded-xl border ${isSuccess
                                    ? 'border-green-500/20'
                                    : isError
                                        ? 'border-red-500/20'
                                        : 'border-yellow-500/20'
                                }`}
                        >
                            Close
                        </Button>
                    </div>

                    {/* FOOTER NOTE */}
                    <p className="text-center text-xs text-white/80 mt-6 font-instrument">
                        MarketBlack Verification System
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    )
}