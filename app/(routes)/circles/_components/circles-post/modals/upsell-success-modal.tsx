'use client'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Copy, ExternalLink, Share2, X, TrendingUp, Sparkles, BarChart3, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type UpsellSuccessModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;
    shareUrl: string;
    copied: boolean;
    handleCopy: () => void;
};

export default function UpsellSuccessModal({ open, setOpen, shareUrl, copied, handleCopy }: UpsellSuccessModalProps) {

    const router = useRouter();
    const [showTips, setShowTips] = useState(false);

    const shareToWhatsApp = () => {
        const text = encodeURIComponent(`Check out this amazing product! ${shareUrl}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    };

    const shareToTwitter = () => {
        const text = encodeURIComponent(`Check out this amazing product!`);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank');
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="p-0 max-h-[90vh] w-[95%] overflow-hidden max-w-md! bg-white dark:bg-zinc-900 flex flex-col">
                {/* Header */}
                <div className='shrink-0 bg-linear-to-r from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700 px-5 py-4 text-white'>
                    <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                            <DialogTitle className='font-inter text-xl font-bold mb-1 flex items-center gap-x-2'>
                                <Sparkles className='size-6' />
                                Upsell Created!
                            </DialogTitle>
                            <p className='text-sm text-white/90'>
                                Share your link and start earning
                            </p>
                        </div>
                        <DialogClose asChild>
                            <Button
                                size={'icon'}
                                variant="ghost"
                                className='w-8 h-8 text-white hover:bg-white/20 rounded-full'
                            >
                                <X className='size-5' />
                            </Button>
                        </DialogClose>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 px-5 py-4">
                    <div className="space-y-5">
                        {/* Success Message */}
                        <div className='bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4'>
                            <div className='flex gap-3'>
                                <div className='bg-green-100 dark:bg-green-900/30 p-2 rounded-full h-fit'>
                                    <Check className='size-5 text-green-600 dark:text-green-400' />
                                </div>
                                <div className='text-sm text-green-900 dark:text-green-100'>
                                    <p className='font-semibold mb-1'>Ready to Share!</p>
                                    <p className='text-green-800 dark:text-green-200'>
                                        Your upsell link is ready. Share it with your audience to start earning commission on every sale.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Link Display */}
                        <div className="bg-linear-to-br from-gray-50 to-gray-100 dark:from-zinc-800 dark:to-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg p-4">
                            <div className='flex items-center justify-between mb-2'>
                                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1.5">
                                    <TrendingUp className='size-3.5' />
                                    Your Upsell Link
                                </p>
                            </div>
                            <div className='bg-white dark:bg-zinc-900 rounded-md p-3 border border-gray-200 dark:border-zinc-700'>
                                <p className="text-sm break-all font-mono text-gray-700 dark:text-gray-300">
                                    {shareUrl}
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2.5">
                            <Button
                                onClick={handleCopy}
                                className="w-full h-11 text-base font-semibold"
                                variant={copied ? "outline" : "default"}
                            >
                                {copied ? (
                                    <>
                                        <Check className="w-5 h-5 mr-2" />
                                        Copied to Clipboard!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-5 h-5 mr-2" />
                                        Copy Link
                                    </>
                                )}
                            </Button>

                            <div className="grid grid-cols-2 gap-2.5">
                                <Button
                                    onClick={shareToWhatsApp}
                                    variant="outline"
                                    className="w-full h-11 font-medium"
                                >
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    WhatsApp
                                </Button>
                                <Button
                                    onClick={shareToTwitter}
                                    variant="outline"
                                    className="w-full h-11 font-medium"
                                >
                                    <Share2 className="w-4 h-4 mr-2" />
                                    Twitter
                                </Button>
                            </div>
                        </div>

                        {/* Tips Section */}
                        <div className="border-t border-gray-200 dark:border-zinc-800 pt-4">
                            <button
                                onClick={() => setShowTips(!showTips)}
                                className="text-sm font-semibold text-gray-900 dark:text-white hover:text-green-600 dark:hover:text-green-400 flex items-center justify-between w-full transition-colors"
                            >
                                <span className='flex items-center gap-2'>
                                    <Sparkles className='size-4 text-green-600 dark:text-green-400' />
                                    Tips to Maximize Your Earnings
                                </span>
                                <span className="text-xs bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded">{showTips ? '▼' : '▶'}</span>
                            </button>

                            {showTips && (
                                <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-400">
                                    <li className="flex items-start gap-3 bg-green-50 dark:bg-green-900/10 p-3 rounded-lg">
                                        <span className="text-green-500 dark:text-green-400 mt-0.5 font-bold text-base">✓</span>
                                        <span>Share on social media platforms where your audience is most active</span>
                                    </li>
                                    <li className="flex items-start gap-3 bg-green-50 dark:bg-green-900/10 p-3 rounded-lg">
                                        <span className="text-green-500 dark:text-green-400 mt-0.5 font-bold text-base">✓</span>
                                        <span>Keep the price competitive. Excessive markup can discourage potential customers</span>
                                    </li>
                                    <li className="flex items-start gap-3 bg-green-50 dark:bg-green-900/10 p-3 rounded-lg">
                                        <span className="text-green-500 dark:text-green-400 mt-0.5 font-bold text-base">✓</span>
                                        <span>Add value by explaining why this product is worth the price</span>
                                    </li>
                                </ul>
                            )}
                        </div>

                        {/* Track Performance Link */}
                        <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                            <div className='flex items-start gap-3'>
                                <div className='bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full h-fit'>
                                    <BarChart3 className='size-5 text-blue-600 dark:text-blue-400' />
                                </div>
                                <div className='flex-1'>
                                    <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
                                        Track Your Performance
                                    </p>
                                    <p className="text-xs text-blue-800 dark:text-blue-200 mb-3">
                                        View your upsell analytics and earnings in real-time
                                    </p>
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="h-9 text-xs font-medium"
                                        onClick={() => {
                                            router.push('/dashboard/my-earnings');
                                        }}
                                    >
                                        Go to Dashboard <ExternalLink className="w-3 h-3 ml-1.5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}