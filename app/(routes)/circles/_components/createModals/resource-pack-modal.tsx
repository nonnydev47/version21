"use client";

import { useState, useEffect, Dispatch, SetStateAction } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Loader2, Package, Calendar, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { format } from "date-fns";
import { targetedPacks, visibilityPacks } from "@/components/custom-ui/resource-pack-modal";
import { RootUser } from "@/lib/server/getUserCached";
import { ItemsLeft } from "../items-left";

interface ResourcePack {
    id: string;
    type: string;
    name: string;
    timeSpan: number;
    quantity: number;
    used: number;
}

interface ResourcePackModalProps {
    isOpen: boolean;
    onClose: (value: boolean) => void;
    userDetails: RootUser | null;
    remainingById: Record<string, number>;
    setRemainingById: Dispatch<SetStateAction<Record<string, number>>>;
    activeTargeted?: string | null;
    setActiveTargeted?: Dispatch<SetStateAction<string | null>>;
    activeVisibility?: string | null;
    setActiveVisibility?: Dispatch<SetStateAction<string | null>>;
    onSave?: (resourceId: string, schedule: { date: Date; time: string }) => void;
}

const getPackIcon = (resource: ResourcePack) => {
    const packs = resource.type === "targeted" ? targetedPacks : visibilityPacks;
    const pack = packs.find((p) => p.timeFrame === resource.timeSpan);
    return pack?.icon || "/assets/visibility6h.png";
};

// ✅ Resource Card Component
function ResourceCard({
    resource,
    remaining,
    setRemaining,
    onSave,
    onClose,
}: {
    resource: ResourcePack;
    remaining: number;
    setRemaining: (newVal: number) => void;
    onSave?: (resourceId: string, schedule: { date: Date; time: string }) => void;
    onClose: () => void;
}) {
    const [showScheduler, setShowScheduler] = useState(false);
    const [scheduledDate, setScheduledDate] = useState<Date | undefined>(undefined);
    const [hasUsed, setHasUsed] = useState(false);

    const safeRemaining = remaining ?? (resource.quantity - resource.used);
    const src = getPackIcon(resource);
    const packUsed = hasUsed || safeRemaining < resource.quantity;

    const handleUseNow = () => {
        if (!scheduledDate) {
            toast.error("Please select a date and time first");
            return;
        }
        if (safeRemaining > 0) {
            setRemaining(safeRemaining - 1);
            setHasUsed(true);
            toast.success("Resource pack activated!");
        }
    };

    const handleSave = () => {
        if (!scheduledDate) {
            toast.error("Select a date and time before saving");
            return;
        }
        onSave?.(resource.id, { date: scheduledDate, time: format(scheduledDate, "HH:mm") });
        onClose();
        toast.success("Resource pack scheduled!");
    };

    const handleRemove = () => {
        setRemaining(safeRemaining + 1);
        setScheduledDate(undefined);
        setHasUsed(false);
        toast.success("Resource pack returned");
    };

    return (
        <div
            className="w-full resource-card-enter"
        >
            <style>{`
                @keyframes slideUpFade {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes slideDownHeight {
                    from {
                        max-height: 0;
                        opacity: 0;
                    }
                    to {
                        max-height: 500px;
                        opacity: 1;
                    }
                }

                .resource-card-enter {
                    animation: slideUpFade 0.3s ease-out forwards;
                }

                .scheduler-expand {
                    animation: slideDownHeight 0.2s ease-out forwards;
                    overflow: hidden;
                }
            `}</style>

            <Card className="bg-linear-to-br from-neutral-900/90 to-neutral-800/90 border-neutral-700 shadow-xl">
                <CardContent className="p-4 space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-3">
                        <div className="flex-1">
                            <h3 className="font-semibold text-white text-base line-clamp-1">
                                {resource.name}
                            </h3>
                            <p className="text-xs text-white/60 mt-1">
                                {resource.timeSpan / 3600}h boost duration
                            </p>
                        </div>
                        <Image
                            src={src}
                            alt="Resource Pack"
                            width={50}
                            height={50}
                            className="h-12 w-12 object-contain"
                        />
                    </div>

                    {/* Items Left */}
                    <ItemsLeft total={resource.quantity} remaining={safeRemaining} />

                    {/* Scheduler */}
                    {showScheduler && (
                        <div
                            className="scheduler-expand"
                        >
                            <DateTimePicker
                                value={scheduledDate}
                                onChange={setScheduledDate}
                                placeholder="Pick date & time"
                            />
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                        {!packUsed && !showScheduler && (
                            <>
                                <Button
                                    onClick={handleUseNow}
                                    disabled={safeRemaining < 1}
                                    className="flex-1 bg-neon-green text-black hover:bg-neon-green/90 font-semibold transition-colors"
                                >
                                    Use Now
                                </Button>
                                <Button
                                    onClick={() => setShowScheduler(true)}
                                    disabled={safeRemaining < 1}
                                    variant="outline"
                                    className="flex-1 border-neutral-600 text-white hover:bg-neutral-800 transition-colors"
                                >
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Schedule
                                </Button>
                            </>
                        )}

                        {showScheduler && !packUsed && (
                            <>
                                <Button
                                    onClick={handleUseNow}
                                    disabled={!scheduledDate}
                                    className="flex-1 bg-neon-green text-black hover:bg-neon-green/90 font-semibold transition-colors"
                                >
                                    Use Now
                                </Button>
                                <Button
                                    onClick={() => {
                                        if (scheduledDate) {
                                            toast.success("Schedule saved");
                                        }
                                        setShowScheduler(false);
                                    }}
                                    variant="outline"
                                    className="flex-1 border-neutral-600 text-white hover:bg-neutral-800 transition-colors"
                                >
                                    {scheduledDate ? "Save Time" : "Hide"}
                                </Button>
                            </>
                        )}

                        {packUsed && (
                            <>
                                {hasUsed && (
                                    <Button
                                        onClick={handleSave}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold transition-colors"
                                    >
                                        Apply to Content
                                    </Button>
                                )}
                                <Button
                                    onClick={handleRemove}
                                    variant="outline"
                                    className="flex-1 border-red-500 text-red-400 hover:bg-red-500/10 transition-colors"
                                >
                                    Remove
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Out of stock */}
                    {safeRemaining < 1 && (
                        <p className="text-xs text-white/50 text-center">
                            Out of stock? Get more from the store
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

// ✅ Main Modal Component
export const ResourcePackModal = ({
    isOpen,
    onClose,
    userDetails,
    remainingById,
    setRemainingById,
    onSave,
}: ResourcePackModalProps) => {
    const [resourcePacks, setResourcePacks] = useState<ResourcePack[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false);

    // ✅ Fetch resource packs
    useEffect(() => {
        if (!isOpen || hasFetched || !userDetails?.id) return;

        setIsLoading(true);

        fetch("/api/collections")
            .then((res) => res.json())
            .then((data) => {
                setResourcePacks(data.packs || []);
                setHasFetched(true);
            })
            .catch((err) => {
                console.error("Failed to fetch resource packs:", err);
                toast.error("Failed to load resource packs");
            })
            .finally(() => setIsLoading(false));
    }, [isOpen, hasFetched, userDetails]);

    const targetedResources = resourcePacks.filter((r) => r.type === "targeted");
    const visibilityResources = resourcePacks.filter((r) => r.type === "visibility");

    const hasTargeted = targetedResources.length > 0;
    const hasVisibility = visibilityResources.length > 0;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-linear-to-b from-[#0f0f0f] via-[#0a0a0a] to-[#0f0f0f] border border-neutral-800 text-white shadow-2xl rounded-2xl p-0 max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] sm:max-w-2xl max-h-[85vh] flex flex-col">
                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b border-neutral-800 shrink-0">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                <Sparkles className="h-5 w-5 text-purple-400" />
                            </div>
                            <DialogTitle className="text-xl font-bold">
                                Boost Your Content
                            </DialogTitle>
                        </div>

                        <DialogClose className="cursor-pointer hover:bg-neutral-800 rounded-lg p-1.5 transition-colors">
                            <X className="h-5 w-5 text-white/70 hover:text-white" />
                        </DialogClose>
                    </div>
                    <p className="text-sm text-white/60 mt-2">
                        Use resource packs to increase visibility and reach
                    </p>
                </DialogHeader>

                {/* Content */}
                <div className="flex-1 overflow-y-auto scrollbar-thin p-5 min-h-0">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-16 space-y-3">
                            <Loader2 className="h-10 w-10 animate-spin text-purple-400" />
                            <p className="text-sm text-white/60">Loading your resource packs...</p>
                        </div>
                    ) : (
                        <Tabs defaultValue="visibility" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 bg-neutral-900 border border-neutral-800">
                                <TabsTrigger
                                    value="visibility"
                                    className="data-[state=active]:bg-purple-600 data-[state=active]:text-white transition-colors"
                                >
                                    <Package className="h-4 w-4 mr-2" />
                                    Visibility ({visibilityResources.length})
                                </TabsTrigger>
                                <TabsTrigger
                                    value="targeted"
                                    className="text-white/30! data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-colors"
                                >
                                    <Sparkles className="h-4 w-4 mr-2" />
                                    Targeted ({targetedResources.length})
                                </TabsTrigger>
                            </TabsList>

                            {/* Visibility Tab */}
                            <TabsContent value="visibility" className="space-y-3 mt-4">
                                {!hasVisibility ? (
                                    <div className="py-16 px-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 flex flex-col items-center text-center">
                                        <div className="h-16 w-16 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4">
                                            <Package className="h-8 w-8 text-purple-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white mb-2">
                                            No Visibility Packs
                                        </h3>
                                        <p className="text-sm text-white/60 mb-6">
                                            Purchase packs from the store to boost your content
                                        </p>
                                    </div>
                                ) : (
                                    visibilityResources.map((resource) => (
                                        <ResourceCard
                                            key={resource.id}
                                            resource={resource}
                                            remaining={remainingById[resource.id] ?? (resource.quantity - resource.used)}
                                            setRemaining={(newVal) =>
                                                setRemainingById((prev) => ({ ...prev, [resource.id]: newVal }))
                                            }
                                            onSave={onSave}
                                            onClose={() => onClose(false)}
                                        />
                                    ))
                                )}
                            </TabsContent>

                            {/* Targeted Tab */}
                            <TabsContent value="targeted" className="space-y-3 mt-4">
                                {!hasTargeted ? (
                                    <div className="py-16 px-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 flex flex-col items-center text-center">
                                        <div className="h-16 w-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
                                            <Sparkles className="h-8 w-8 text-blue-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white mb-2">
                                            No Targeted Packs
                                        </h3>
                                        <p className="text-sm text-white/60 mb-6">
                                            Purchase packs from the store to reach specific audiences
                                        </p>
                                    </div>
                                ) : (
                                    targetedResources.map((resource) => (
                                        <ResourceCard
                                            key={resource.id}
                                            resource={resource}
                                            remaining={remainingById[resource.id] ?? (resource.quantity - resource.used)}
                                            setRemaining={(newVal) =>
                                                setRemainingById((prev) => ({ ...prev, [resource.id]: newVal }))
                                            }
                                            onSave={onSave}
                                            onClose={() => onClose(false)}
                                        />
                                    ))
                                )}
                            </TabsContent>
                        </Tabs>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};