"use client";

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, BarChart3, X } from "lucide-react";
import { toast } from "sonner";
import { Dispatch, SetStateAction, useRef } from "react";
import { useCallback } from "react";

interface PollModalProps {
    pollModalOpen: boolean;
    setPollModalOpen: (open: boolean) => void;
    contentPoll: boolean;
    setContentPoll: (val: boolean) => void
    choices: string[];
    setChoices: Dispatch<SetStateAction<string[]>>;
    handleChoiceChange: (index: number, value: string) => void;
    removeChoiceField: (index: number) => void;
    addChoiceField: () => void;
    pollQuestion: string;
    setPollQuestion: Dispatch<SetStateAction<string>>;
}

function useDebounce<T extends (...args: any[]) => any>(
    callback: T,
    delay: number
): (...args: Parameters<T>) => void {
    const timeoutRef = useRef<NodeJS.Timeout>();

    return useCallback((...args: Parameters<T>) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            callback(...args);
        }, delay);
    }, [callback, delay]);
}

export function PollModal({
    pollModalOpen,
    setPollModalOpen,
    contentPoll,
    setContentPoll,
    choices,
    setChoices,
    handleChoiceChange,
    removeChoiceField,
    addChoiceField,
    pollQuestion,
    setPollQuestion
}: PollModalProps) {
    const handleTogglePoll = () => {
        if (contentPoll) {
            setPollQuestion("");
            setContentPoll(false);
            setChoices(['', '']);
            toast.success("Poll removed");
        } else {
            setContentPoll(true);
            toast.success("Poll enabled");
        }
    };

    const handleClose = () => {
        if (!contentPoll) {
            setChoices(['', '']);
            setPollQuestion("");
        }
        setPollModalOpen(false);
    };

    return (
        <Dialog open={pollModalOpen} onOpenChange={handleClose}>
            <style>{`
                @keyframes fadeScaleIn {
                    from {
                        opacity: 0;
                        transform: scale(0.92);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes slideInLeft {
                    from {
                        opacity: 0;
                        transform: translateX(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes pulse-scale {
                    0%, 100% {
                        transform: scale(1);
                    }
                    50% {
                        transform: scale(1.08);
                    }
                }

                .poll-container {
                    animation: fadeScaleIn 0.25s ease-out forwards;
                }

                .choice-item {
                    animation: slideInLeft 0.2s ease-out forwards;
                    opacity: 0;
                }

                .pulse-icon {
                    animation: pulse-scale 3s ease-in-out infinite;
                }

                .create-poll-btn {
                    transition: transform 0.2s ease-out;
                }

                .create-poll-btn:hover {
                    transform: scale(1.03);
                }

                .create-poll-btn:active {
                    transform: scale(0.97);
                }
            `}</style>

            <DialogContent
                className="
                    bg-linear-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70 border border-neutral-800 
                    text-white shadow-xl rounded-2xl p-4! max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)]
                "
            >
                <div
                    key={contentPoll ? "active-poll" : "no-poll"}
                    className="poll-container py-4"
                >
                    <DialogHeader>
                        <div className="flex items-start justify-between border-b pb-3 border-neutral-400">
                            <DialogTitle className="text-xl font-bold font-inter text-left flex items-center gap-x-2">
                                <BarChart3 className="h-5 w-5 text-green-500" />
                                {contentPoll ? "Manage Poll" : "Create Poll"}
                            </DialogTitle>

                            <DialogClose className="cursor-pointer">
                                <X className="stroke-2 text-red-500 hover:text-red-500/90 transition-colors" />
                            </DialogClose>
                        </div>

                    </DialogHeader>

                    {contentPoll ? (
                        <div className="space-y-4 mt-6">
                            {/* POLL QUESTION FIELD */}
                            <div className="space-y-2 mb-6">
                                <label className="text-sm text-white/70">Poll Question</label>
                                <Input
                                    placeholder="Enter your poll question"
                                    value={pollQuestion}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setTimeout(() => setPollQuestion(value), 0);
                                    }}

                                    className="bg-neutral-800 border-neutral-700 text-white placeholder:text-white/40 focus:ring-neon-green/50"
                                />
                            </div>

                            <p className="text-sm text-white/70">
                                Add or edit your poll options below:
                            </p>

                            <div className="space-y-3 max-h-60 overflow-y-auto 500:card-scrollbar px-1">
                                {choices.map((choice, index) => (
                                    <div
                                        key={index}
                                        className="choice-item flex items-center gap-2"
                                        style={{
                                            animationDelay: `${index * 50}ms`,
                                        }}
                                    >
                                        <div className="h-8 w-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-semibold text-neon-green shrink-0">
                                            {index + 1}
                                        </div>
                                        <Input
                                            placeholder={`Option ${index + 1}`}
                                            value={choice}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                setTimeout(() => handleChoiceChange(index, value), 0);
                                            }}
                                            className="bg-neutral-800 border-neutral-700 text-white placeholder:text-white/40 focus:ring-neon-green/50"
                                        />
                                        {choices.length > 2 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeChoiceField(index)}
                                                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {choices.length < 4 && (
                                <Button
                                    onClick={addChoiceField}
                                    variant="outline"
                                    className="w-full border-neutral-700 text-white/80 hover:text-white/90 hover:bg-neutral-700/80 bg-neutral-800/50 mt-4 transition-colors"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Option
                                </Button>
                            )}

                            <div className="pt-4 border-t border-neutral-700 flex gap-3">
                                <Button
                                    variant="ghost"
                                    onClick={() => {
                                        setContentPoll(false);
                                        setChoices(['', '']);
                                        setPollQuestion("");
                                        toast.success("Poll disabled");
                                    }}
                                    className="flex-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                                >
                                    Remove Poll
                                </Button>
                                <Button
                                    onClick={() => {
                                        const validChoices = choices.filter(c => c.trim() !== "");
                                        if (validChoices.length < 2) {
                                            toast.error("Add at least 2 options");
                                            return;
                                        }
                                        if (!pollQuestion.trim()) {
                                            toast.error("AA poll needs a question");
                                            return;
                                        }
                                        setPollModalOpen(false);
                                        toast.success("Poll created");
                                    }}
                                    className="flex-1 bg-neon-green text-black hover:bg-neon-green/80 font-semibold transition-colors"
                                >
                                    Done
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-8 py-8 w-full rounded-2xl bg-neutral-900/50 border border-neutral-800 backdrop-blur-xl flex flex-col items-center text-center space-y-4">
                            <div className="absolute inset-0 bg-gradient-to-b from-neon-green/5 to-transparent pointer-events-none rounded-2xl" />

                            <div
                                className="pulse-icon h-12 w-12 rounded-xl bg-neutral-800 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(0,255,120,0.25)]"
                            >
                                <BarChart3 className="h-6 w-6 text-neon-green" />
                            </div>

                            <div>
                                <h3 className="text-base font-semibold text-white">No Poll Active</h3>
                                <p className="text-sm text-white/60 mt-2">
                                    Create a poll to gather opinions from your audience
                                </p>
                            </div>

                            <div
                                className="create-poll-btn w-full px-4"
                            >
                                <Button
                                    onClick={handleTogglePoll}
                                    className="
                                        w-full h-11 rounded-xl
                                        bg-neon-green text-black font-bold
                                        hover:bg-neon-green/80
                                        transition cursor-pointer
                                    "
                                >
                                    <Plus className="h-4 w-4" />
                                    Create Poll
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}