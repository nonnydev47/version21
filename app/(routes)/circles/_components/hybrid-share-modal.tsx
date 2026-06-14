"use client";

import React, { useState } from 'react';
import { Share2, Copy, Check, AlertCircle, X } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { FaFacebookF, FaWhatsapp } from 'react-icons/fa6';
import Link from 'next/link';
import { toast } from 'sonner';
import { DialogClose } from '@radix-ui/react-dialog';
import { BsTwitterX } from 'react-icons/bs';

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    shareUrl: string;
    shareTitle: string;
}

export function HybridShareModal({
    isOpen,
    onClose,
    shareUrl,
    shareTitle
}: ShareModalProps) {
    const [copied, setCopied] = useState(false);

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            toast.success('Link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleShare = (platform: 'whatsapp' | 'twitter' | 'facebook') => {
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedTitle = encodeURIComponent(shareTitle);

        const urls = {
            whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        };

        window.open(urls[platform], '_blank', 'width=600,height=400');
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="overflow-hidden max-w-md sm:max-w-md max-h-[90%] px-3! xs:px-4! gap-0 w-[97%]">
                <DialogClose className='absolute right-0 top-0 w-fit bg-red-500/80 rounded-tr-lg text-white/90 hover:bg-white hover:text-red-500 p-1'>
                    <X className='stroke-2 w-5 -5' />
                </DialogClose>

                {/* Header */}
                <DialogHeader className="pb-4 items-start gap-1">
                    <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Share2 className="w-6 h-6 text-green-500" />
                        Share Content
                    </DialogTitle>
                    <DialogDescription className="text-sm text-gray-500 dark:text-gray-400 pl-8!">
                        Spread the word with your network
                    </DialogDescription>
                </DialogHeader>

                <div className="overflow-hidden">
                    <div className='overflow-y-auto overflow-x-hidden py-2 px-1.5 xs:px-4 scrollbar-thin'>
                        {/* Info Banner */}
                        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                                <p className="text-blue-900 dark:text-blue-100 font-medium">
                                    Regular Share
                                </p>
                                <p className="text-blue-700 dark:text-blue-300 text-xs mt-0.5">
                                    This is a standard share. You won&apos;t earn commissions from this action.
                                </p>
                            </div>
                        </div>

                        {/* Share Options */}
                        <div className="pb-4">
                            <div className="grid grid-cols-3 gap-5">
                                {/* WhatsApp */}
                                <button
                                    onClick={() => handleShare('whatsapp')}
                                    className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-2 border-green-200 dark:border-green-900 hover:border-green-400 dark:hover:border-green-700 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                                >
                                    <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center group-hover:bg-green-600 transition-colors">
                                        <FaWhatsapp className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="hidden 375:text-sm font-medium text-gray-900 dark:text-white">
                                        WhatsApp
                                    </span>
                                </button>

                                {/* Twitter */}
                                <button
                                    onClick={() => handleShare('twitter')}
                                    className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-950/20 dark:to-sky-950/20 border-2 border-blue-200 dark:border-blue-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center group-hover:bg-gray-800 transition-colors">
                                        <BsTwitterX className="w-5 h-5 text-white/90" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-900 dark:text-white hidden 375:text-sm">
                                        Twitter
                                    </span>
                                </button>

                                {/* Facebook */}
                                <button
                                    onClick={() => handleShare('facebook')}
                                    className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-2 border-blue-200 dark:border-blue-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                                >
                                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center group-hover:bg-blue-700 transition-colors">
                                        <FaFacebookF className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-900 dark:text-white hidden 375:text-sm">
                                        Facebook
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Copy Link Section */}
                        <div className="pb-6">
                            <div className="relative">
                                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 block">
                                    Or copy link
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={shareUrl}
                                        readOnly
                                        className="flex-1 px-4 py-3 h-10 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-600"
                                    />
                                    <button
                                        onClick={handleCopyLink}
                                        className={`px-4 h-10 rounded-lg font-medium font-instrument transition-all duration-300 flex items-center gap-2 shrink-0 ${copied
                                            ? 'bg-green-500 text-white'
                                            : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
                                            }`}
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-4 h-4 stroke-3" />
                                                <span className='hidden 375:block text-sm'>Copied</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4" />
                                                <span className='hidden 375:block text-sm'>Copy</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="py-4 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl border-t border-gray-200 dark:border-gray-800">
                            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                                <span className="block">
                                    Want to earn commissions?
                                </span>
                                <button className="text-green-600 dark:text-green-400 font-semibold hover:underline">
                                    <Link href="/about-us#referral-scheme">
                                        Learn about our Referral Scheme
                                    </Link>
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}