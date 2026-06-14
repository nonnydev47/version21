"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Link2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface PageProps {
    isOpen: boolean;
    onClose: () => void;
    links: string[];
    handleLinkChange: (index: number, value: string) => void;
    addLinksField: () => void;
    removeLinksField: (index: number) => void;
}

export const LinksModal = ({
    isOpen,
    onClose,
    links,
    handleLinkChange,
    addLinksField,
    removeLinksField
}: PageProps) => {

    const handleSave = () => {
        const validLinks = links.filter(l => l.trim() !== "");

        if (validLinks.length === 0) {
            toast.error("Please add at least one link");
            return;
        }

        toast.success(`${validLinks.length} link${validLinks.length > 1 ? 's' : ''} added! `);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <style>{`
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(var(--slide-dir, -20px));
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes slideOut {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(20px);
                    }
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }

                .link-item-enter {
                    animation: slideIn 0.2s ease-out forwards;
                    --slide-dir: -20px;
                }

                .link-item-exit {
                    animation: slideOut 0.2s ease-out forwards;
                }

                .add-button-fade {
                    animation: fadeIn 0.2s ease-out forwards;
                    animation-delay: 0.2s;
                    opacity: 0;
                }
            `}</style>

            <DialogContent className="bg-gradient-to-b from-[#0f0f0f] via-[#0a0a0a] to-[#0f0f0f] border border-neutral-800 text-white shadow-2xl rounded-2xl p-0 max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] sm:max-w-md max-h-[85vh] flex flex-col">

                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b border-neutral-800 shrink-0">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <Link2 className="h-5 w-5 text-blue-400" />
                            </div>
                            <DialogTitle className="text-xl font-bold">
                                External Links
                            </DialogTitle>
                        </div>

                        <DialogClose className="cursor-pointer hover:bg-neutral-800 rounded-lg p-1.5 transition-colors">
                            <X className="h-5 w-5 text-white/70 hover:text-white" />
                        </DialogClose>
                    </div>
                    <p className="text-sm text-white/60 mt-2">
                        Add links to external resources or social media
                    </p>
                </DialogHeader>

                {/* Content */}
                <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-3 min-h-0">
                    {links.map((link, index) => (
                        <div
                            key={index}
                            className="space-y-2 link-item-enter"
                        >
                            <label className="text-sm text-white/70 font-medium flex items-center gap-2">
                                <Link2 className="h-3.5 w-3.5" />
                                Link {index + 1}
                            </label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder={`https://example.com`}
                                    value={link}
                                    onChange={(e) => handleLinkChange(index, e.target.value)}
                                    className="bg-neutral-900 border-neutral-700 text-white placeholder:text-white/40"
                                />
                                {links.length > 1 && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            removeLinksField(index);
                                            toast.success("Link removed");
                                        }}
                                        className="shrink-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Add Link Button */}
                    {links.length < 4 && (
                        <div className="add-button-fade">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    addLinksField();
                                    toast.success("Link field added");
                                }}
                                className="w-full border-dashed border-neutral-700 text-white/70 hover:text-white hover:bg-neutral-800 hover:border-neutral-600 transition-colors"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Another Link
                            </Button>
                        </div>
                    )}

                    {links.length >= 4 && (
                        <p className="text-xs text-white/50 text-center">
                            Maximum 4 links allowed
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 pt-4 border-t border-neutral-800 shrink-0">
                    <div className="flex gap-3">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 text-white/70 hover:text-white hover:bg-neutral-800 transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
                        >
                            <Link2 className="h-4 w-4 mr-2" />
                            Save Links
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};