'use client'

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { MapPin, Loader2, X, Navigation } from "lucide-react";

export const LocationModal = ({
    isOpen,
    onClose,
    location,
    setLocation,
    detectLocation,
    loadingLocation,
}: {
    isOpen: boolean;
    onClose: () => void;
    location: string;
    setLocation: (loc: string) => void;
    detectLocation: () => void;
    loadingLocation: boolean;
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <style>{`
                .detect-btn {
                    transition: transform 0.2s ease-out;
                }

                .detect-btn:hover:not(:disabled) {
                    transform: scale(1.02);
                }

                .detect-btn:active:not(:disabled) {
                    transform: scale(0.98);
                }
            `}</style>

            <DialogContent className="bg-linear-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70 border border-neutral-800 text-white shadow-xl rounded-2xl p-0 max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] sm:max-w-md">

                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b border-neutral-800">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <MapPin className="h-5 w-5 text-blue-400" />
                            </div>
                            <DialogTitle className="text-white/90 text-xl font-semibold">
                                Set Location
                            </DialogTitle>
                        </div>

                        <DialogClose className="cursor-pointer hover:bg-neutral-800 rounded-lg p-1.5 transition-colors">
                            <X className="h-5 w-5 text-white/70 hover:text-white" />
                        </DialogClose>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="p-5 space-y-4">
                    <p className="text-sm text-white/60">
                        Help others find your content by adding a location
                    </p>

                    {/* Location Input */}
                    <div className="space-y-2">
                        <Label htmlFor="location" className="text-white/80 text-sm">
                            Location
                        </Label>
                        <Input
                            id="location"
                            placeholder="e.g., Lagos, Nigeria"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            disabled={loadingLocation}
                            className="bg-neutral-900 border-neutral-700 text-white placeholder:text-white/40 focus:ring-blue-500/50 focus:border-blue-500"
                        />
                    </div>

                    {/* Auto Detect Button */}
                    <button
                        onClick={detectLocation}
                        disabled={loadingLocation}
                        className="detect-btn w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loadingLocation ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Detecting... </span>
                            </>
                        ) : (
                            <>
                                <Navigation className="h-4 w-4" />
                                <span>Auto-Detect Location</span>
                            </>
                        )}
                    </button>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-neutral-800">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 text-white/70 hover:text-white hover:bg-neutral-800 transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (!location.trim()) {
                                    toast.error("Please enter a location");
                                    return;
                                }
                                onClose();
                                toast.success("Location saved");
                            }}
                            disabled={!location.trim()}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Save Location
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};