'use client'
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { FormattedContent } from '@/types/mbSchema';
import { DollarSign, Info, Loader2, ShoppingCart, X } from 'lucide-react';

type BuyModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;

    buyActive: boolean;
    startBuyCheckout: () => void;

    content: FormattedContent;
    buyStoppedCreateChatRoomStart: boolean;
};

const cleanPrice = (price: string | number | null | undefined): number => {
    if (!price) return 0;
    if (typeof price === 'number') return price;
    return parseFloat(price.replace(/[₦,]/g, '').replace(/[^\d.]/g, ''));
};

export default function BuyModal({
    open,
    setOpen,
    buyActive,
    startBuyCheckout,
    content,
    buyStoppedCreateChatRoomStart
}: BuyModalProps) {
    const vendorPrice = content.salePrice
        ? cleanPrice(content.salePrice)
        : typeof content.price === 'number'
            ? content.price
            : cleanPrice(content.price);

    const platformFee = Math.round(vendorPrice * 0.015) + 150;
    const totalPrice = vendorPrice + platformFee;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
                className='p-0 max-h-[90vh] w-[95%] overflow-hidden max-w-md! bg-white dark:bg-zinc-900 flex flex-col'
            >
                {buyStoppedCreateChatRoomStart ? (
                    <>
                        <div className='relative space-y-2'>
                            <div className='h-1.5 w-full bg-gray-200 rounded-full overflow-hidden'>
                                <div className='h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-pulse' style={{ width: '75%' }} />
                            </div>
                            <div className='px-1.5'>
                                <Loader2 className='relative animate-spin size-12 text-blue-600' />
                            </div>
                        </div>

                        <div className='space-y-2 px-2 pb-4'>
                            <p className='font-inter font-semibold text-gray-900'>
                                Setting up your checkout room
                            </p>
                            <p className='font-inter text-sm text-gray-600'>
                                This will only take a moment...
                            </p>
                        </div>
                    </>

                ) : (
                    <>
                        {/* Header */}
                        <div className='shrink-0 bg-linear-to-r from-emerald-500 to-teal-600 dark:from-emerald-600 dark:to-teal-700 px-5 py-4 text-white'>
                            <div className='flex items-start justify-between'>
                                <div className='flex-1'>
                                    <DialogTitle className='font-inter text-xl font-bold mb-1 flex items-center gap-x-2'>
                                        <ShoppingCart className='size-6' />
                                        Buy Content
                                    </DialogTitle>

                                    <p className='text-sm text-white/90'>
                                        Review your purchase before checkout
                                    </p>
                                </div>

                                <DialogClose asChild>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        disabled={buyActive}
                                        className='w-8 h-8 text-white hover:bg-white/20 rounded-full'
                                    >
                                        <X className='size-5' />
                                    </Button>
                                </DialogClose>
                            </div>
                        </div>

                        {/* Body */}
                        <div className='overflow-y-auto flex-1 px-5 py-4 space-y-5'>

                            {/* Content */}
                            <div className='bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 border border-gray-200 dark:border-zinc-700'>
                                <div className='flex items-center justify-between'>
                                    <div className='flex-1'>
                                        <p className='text-xs text-gray-600 dark:text-gray-400 font-medium'>
                                            Content
                                        </p>

                                        <p className='text-lg font-bold text-gray-900 dark:text-white mt-1 line-clamp-2'>
                                            {content.title}
                                        </p>
                                    </div>

                                    <div className='bg-emerald-100 dark:bg-emerald-900/30 p-3 rounded-full'>
                                        <ShoppingCart className='size-6 text-emerald-600 dark:text-emerald-400' />
                                    </div>
                                </div>
                            </div>

                            {/* Vendor Price */}
                            <div className='bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 border border-gray-200 dark:border-zinc-700'>
                                <div className='flex items-center justify-between'>
                                    <div>
                                        <p className='text-xs text-gray-600 dark:text-gray-400 font-medium'>
                                            Vendor Price
                                        </p>

                                        <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
                                            ₦{vendorPrice.toLocaleString()}
                                        </p>
                                    </div>

                                    <div className='bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full'>
                                        <DollarSign className='size-6 text-blue-600 dark:text-blue-400' />
                                    </div>
                                </div>
                            </div>

                            {/* Checkout Breakdown */}
                            <div className='bg-linear-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800 space-y-3'>

                                <div className='flex items-center justify-between'>
                                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                                        Content Price:
                                    </span>

                                    <span className='text-sm font-semibold text-gray-900 dark:text-white'>
                                        ₦{vendorPrice.toLocaleString()}
                                    </span>
                                </div>

                                <div className='flex items-center justify-between bg-white/50 dark:bg-black/20 p-2 rounded'>
                                    <span className='text-xs text-gray-600 dark:text-gray-400'>
                                        Platform Fee (1.5% + ₦150):
                                    </span>

                                    <span className='text-xs font-semibold text-gray-700 dark:text-gray-300'>
                                        ₦{platformFee.toLocaleString()}
                                    </span>
                                </div>

                                <div className='border-t border-emerald-200 dark:border-emerald-700 pt-3 flex items-center justify-between'>
                                    <span className='text-sm font-bold text-gray-900 dark:text-white'>
                                        Total Due:
                                    </span>

                                    <span className='text-lg font-bold text-green-600 dark:text-green-400'>
                                        ₦{totalPrice.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Info */}
                            <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-900 dark:text-blue-100'>
                                <div className='flex gap-2'>
                                    <Info className='size-5 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5' />

                                    <div>
                                        <p className='font-semibold mb-1'>
                                            What happens next?
                                        </p>

                                        <p className='text-xs leading-relaxed'>
                                            We'll create a secure checkout room for this purchase and you'll be directed to that page.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className='shrink-0 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 px-5 py-4'>
                            <Button
                                onClick={startBuyCheckout}
                                disabled={buyActive}
                                className='w-full h-12 text-base font-semibold'
                            >
                                {buyActive ? (
                                    <>
                                        <Loader2 className='w-5 h-5 animate-spin mr-2' />
                                        Creating Checkout...
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart className='w-5 h-5 mr-2' />
                                        Continue To Checkout
                                    </>
                                )}
                            </Button>
                        </div>
                    </>
                )}

            </DialogContent>
        </Dialog >
    )
}