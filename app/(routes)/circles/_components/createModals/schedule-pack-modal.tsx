"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { toast } from "sonner";
import { format } from "date-fns";
import { X, Calendar, Clock, CheckCircle2 } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

interface SchedulePackModalProps {
    isOpen: boolean;
    onClose: (value: boolean) => void;
    schedulerBeginTime: Date | null;
    setSchedulerBeginTime: Dispatch<SetStateAction<Date | null>>;
}

export const SchedulePackModal = ({
    isOpen,
    onClose,
    schedulerBeginTime,
    setSchedulerBeginTime,
}: SchedulePackModalProps) => {

    const handleSave = () => {
        if (!schedulerBeginTime) {
            toast.error("Please pick a date and time before saving");
            return;
        }

        toast.success("Content scheduled successfully!");
        onClose(false);
    };

    const handleClearSchedule = () => {
        setSchedulerBeginTime(null);
        toast.success("Schedule cleared");
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <style>{`
                @keyframes slideUpFade {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .schedule-preview {
                    animation: slideUpFade 0.3s ease-out forwards;
                }
            `}</style>

            <DialogContent className="bg-gradient-to-b from-[#0f0f0f] via-[#0a0a0a] to-[#0f0f0f] border border-neutral-800 text-white shadow-2xl rounded-2xl p-0 max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] sm:max-w-md">

                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b border-neutral-800">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <Calendar className="h-5 w-5 text-blue-400" />
                            </div>
                            <DialogTitle className="text-xl font-bold">
                                Schedule Content
                            </DialogTitle>
                        </div>

                        <DialogClose className="cursor-pointer hover:bg-neutral-800 rounded-lg p-1.5 transition-colors">
                            <X className="h-5 w-5 text-white/70 hover:text-white" />
                        </DialogClose>
                    </div>
                    <p className="text-sm text-white/60 mt-2">
                        Choose when your content should go live
                    </p>
                </DialogHeader>

                {/* Content */}
                <div className="p-5 space-y-4">
                    {/* Date Time Picker */}
                    <div className="space-y-2">
                        <label className="text-sm text-white/80 font-medium flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Select Date & Time
                        </label>
                        <DateTimePicker
                            value={schedulerBeginTime || undefined}
                            onChange={(date: Date | undefined) => {
                                if (date) setSchedulerBeginTime(date);
                            }}
                            placeholder="Pick date & time"
                        />
                    </div>

                    {/* Preview */}
                    {schedulerBeginTime && (
                        <div
                            className="schedule-preview p-4 rounded-lg bg-blue-500/10 border border-blue-500/20"
                        >
                            <div className="flex items-start gap-3">
                                <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-white">Scheduled for: </p>
                                    <p className="text-lg font-bold text-blue-400 mt-1">
                                        {format(schedulerBeginTime, "PPP 'at' p")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-4 border-t border-neutral-800">
                        {schedulerBeginTime && (
                            <Button
                                variant="outline"
                                onClick={handleClearSchedule}
                                className="flex-1 border-neutral-700 text-gray-800 hover:text-white hover:bg-neutral-800 transition-colors"
                            >
                                Clear
                            </Button>
                        )}
                        <Button
                            onClick={handleSave}
                            disabled={!schedulerBeginTime}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Calendar className="h-4 w-4 mr-2" />
                            Save Schedule
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};