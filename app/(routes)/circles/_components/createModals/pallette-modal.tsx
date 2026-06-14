"use client";

import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogClose, } from "@/components/ui/dialog";
import { Clipboard, X } from "lucide-react";

interface PaletteModalProps {
    palletModalOpen: boolean;
    setPalletModalOpen: (open: boolean) => void;

    selectedPalette: string | null;
    setSelectedPalette: (val: string) => void;
}

export default function PaletteModal({
    palletModalOpen,
    setPalletModalOpen,
    selectedPalette,
    setSelectedPalette,
}: PaletteModalProps) {
    const paletteOptions = [
        "stroke-gray-500",
        "stroke-red-500",
        "stroke-yellow-500",
        "stroke-green-500",
        "stroke-blue-500",
    ];

    return (
        <Dialog open={palletModalOpen} onOpenChange={setPalletModalOpen}>
            <style>{`
                .palette-item {
                    transition: transform 0.2s ease-out;
                }

                .palette-item:hover {
                    transform: scale(1.1);
                }

                .palette-item:active {
                    transform: scale(0.95);
                }
            `}</style>

            <DialogContent
                className="
          bg-gradient-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70
          border border-white/5 shadow-xl 
          rounded-2xl p-6!
        "
            >
                <DialogHeader>
                    <div className="flex justify-between items-center border-b pb-1 border-white/10">
                        <DialogTitle className="text-center font-semibold text-white/80 text-base mb-2 border-b pb-1 border-white/10">
                            Choose a Palette
                        </DialogTitle>

                        <DialogClose className="cursor-pointer">
                            <X className="stroke-2 text-red-500 hover:text-red-500/90 transition-colors" />
                        </DialogClose>
                    </div>

                </DialogHeader>

                <p className="text-center text-xs text-white/40 mb-4">
                    Select a palette if you don&apos;t plan on using an image
                </p>

                <div className="flex flex-wrap gap-6 justify-center px-3">
                    {paletteOptions.map((color, idx) => {
                        const isSelected = selectedPalette === color;

                        return (
                            <div
                                key={idx}
                                onClick={() => setSelectedPalette(color)}
                                className="
                  palette-item
                  w-14 h-14 flex items-center justify-center
                  cursor-pointer rounded-xl
                "
                            >
                                <div
                                    className={`
                    p-3 rounded-xl border transition-all duration-200
                    ${isSelected ? "border-neon-green shadow-[0_0_10px_#39FF14]" : "border-white/10"}
                  `}
                                >
                                    <Clipboard
                                        size={32}
                                        className={`${color} transition-colors duration-200 ${isSelected ? "text-neon-green" : "text-white/60"
                                            }`}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </DialogContent>
        </Dialog>
    );
}