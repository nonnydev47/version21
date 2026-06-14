/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Info, Loader2, X, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';
import { FormattedContent } from '@/types/mbSchema';

type UpsellModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;
    form: any;
    onSubmit: (data: any) => void;
    upsellingActive: boolean;
    content: FormattedContent;
};

const extractNumber = (price: string | number): number => {
    if (typeof price === 'number') return price;
    const numeric = price.replace(/[^\d.]/g, '');
    return Number(numeric);
};

export default function UpsellModal({ open, setOpen, form, onSubmit, upsellingActive, content }: UpsellModalProps) {
    const upsellPrice = form.watch('upsellPrice') ?? 0;
    const originalPrice = extractNumber(content.salePrice ?? content.price);
    const profit = upsellPrice > originalPrice ? (upsellPrice - originalPrice) : 0;
    const profitMargin = upsellPrice > 0 ? ((profit / upsellPrice) * 100).toFixed(1) : 0;
    const platformFee = Math.round(upsellPrice * 0.015) + 150;
    const customerPays = upsellPrice + platformFee;

    return (
        <Dialog open={open} onOpenChange={() => setOpen(!open)}>
            <DialogContent
                className='p-0 max-h-[90vh] w-[95%] overflow-hidden max-w-md! bg-white dark:bg-zinc-900 flex flex-col'
            >
                {/* Header */}
                <div className='shrink-0 bg-linear-to-r from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700 px-5 py-4 text-white'>
                    <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                            <DialogTitle className='font-inter text-xl font-bold mb-1 flex items-center gap-x-2'>
                                <TrendingUp className='size-6' />
                                Create Upsell
                            </DialogTitle>
                            <p className='text-sm text-white/90'>
                                Set your price and earn commission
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
                <div className='overflow-y-auto flex-1 px-5 py-4'>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="space-y-5 w-full">
                            <input type="hidden" {...form.register("contentId")} />
                            <input type="hidden" {...form.register("upsellerId")} />

                            {/* Original Price Display */}
                            <div className='bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 border border-gray-200 dark:border-zinc-700'>
                                <div className='flex items-center justify-between'>
                                    <div>
                                        <p className='text-xs text-gray-500 dark:text-gray-400 font-medium mb-1'>
                                            Vendor Price
                                        </p>
                                        <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                                            ₦{originalPrice.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className='bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full'>
                                        <DollarSign className='size-6 text-blue-600 dark:text-blue-400' />
                                    </div>
                                </div>
                            </div>

                            {/* Upsell Price Input */}
                            <FormField
                                control={form.control}
                                name="upsellPrice"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='font-instrument text-sm font-semibold flex items-center gap-1.5'>
                                            Your Upsell Price (₦)
                                            <Popover>
                                                <PopoverTrigger>
                                                    <Info className='size-4 cursor-pointer text-gray-400' />
                                                </PopoverTrigger>
                                                <PopoverContent className='max-w-[280px] text-sm'>
                                                    Set a price higher than the original. Your profit is the difference between your price and the vendor&apos;s price.
                                                </PopoverContent>
                                            </Popover>
                                        </FormLabel>
                                        <FormControl>
                                            <div className='relative'>
                                                <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold'>
                                                    ₦
                                                </span>
                                                <Input
                                                    type="number"
                                                    placeholder="Enter your upsell price"
                                                    disabled={upsellingActive}
                                                    value={field.value || ""}
                                                    onChange={(e) =>
                                                        field.onChange(e.target.value === "" ? "" : e.target.valueAsNumber)
                                                    }
                                                    className='pl-8 text-lg font-semibold h-12'
                                                />
                                            </div>
                                        </FormControl>
                                        {field.value > 0 && field.value <= originalPrice && (
                                            <div className='flex items-start gap-2 text-amber-600 dark:text-amber-500 text-xs mt-2 bg-amber-50 dark:bg-amber-900/20 p-2 rounded'>
                                                <AlertCircle className='size-4 shrink-0 mt-0.5' />
                                                <span>Upsell price must be higher than the original price (₦{originalPrice.toLocaleString()})</span>
                                            </div>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Earnings Breakdown */}
                            {upsellPrice > originalPrice && (
                                <div className='bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800 space-y-3'>
                                    <div className='flex items-center gap-2 mb-2'>
                                        <TrendingUp className='size-5 text-green-600 dark:text-green-400' />
                                        <h3 className='font-semibold text-green-900 dark:text-green-100'>
                                            Earnings Breakdown
                                        </h3>
                                    </div>

                                    <div className='space-y-2.5'>
                                        <div className='flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800'>
                                            <span className='text-sm text-gray-600 dark:text-gray-300'>
                                                Your Profit
                                            </span>
                                            <span className='font-bold text-green-600 dark:text-green-400 text-lg'>
                                                ₦{profit.toLocaleString()}
                                            </span>
                                        </div>

                                        <div className='flex justify-between items-center text-sm'>
                                            <span className='text-gray-600 dark:text-gray-400'>
                                                Vendor Gets
                                            </span>
                                            <span className='font-medium text-gray-900 dark:text-white'>
                                                ₦{originalPrice.toLocaleString()}
                                            </span>
                                        </div>

                                        <div className='flex justify-between items-center text-sm'>
                                            <span className='text-gray-600 dark:text-gray-400'>
                                                Profit Margin
                                            </span>
                                            <span className='font-medium text-gray-900 dark:text-white'>
                                                {profitMargin}%
                                            </span>
                                        </div>

                                        <div className='flex justify-between items-center text-sm pt-2 border-t border-green-200 dark:border-green-800'>
                                            <span className='text-gray-600 dark:text-gray-400'>
                                                Platform Fee (1.5% + ₦150)
                                            </span>
                                            <span className='font-medium text-gray-900 dark:text-white'>
                                                ₦{platformFee.toLocaleString()}
                                            </span>
                                        </div>

                                        <div className='flex justify-between items-center pt-2 border-t-2 border-green-300 dark:border-green-700'>
                                            <span className='font-semibold text-gray-900 dark:text-white'>
                                                Customer Pays
                                            </span>
                                            <span className='font-bold text-lg text-gray-900 dark:text-white'>
                                                ₦{customerPays.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Info Box */}
                            <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-900 dark:text-blue-100'>
                                <div className='flex gap-2'>
                                    <Info className='size-5 shrink-0 text-blue-600 dark:text-blue-400' />
                                    <p>
                                        You&apos;ll receive a shareable link after creating this upsell. Share it with your audience to start earning!
                                    </p>
                                </div>
                            </div>
                        </form>
                    </Form>
                </div>

                {/* Fixed Footer */}
                <div className='shrink-0 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 px-5 py-4'>
                    <Button
                        className='w-full h-12 text-base font-semibold'
                        onClick={form.handleSubmit(onSubmit)}
                        disabled={upsellingActive || upsellPrice <= originalPrice}
                    >
                        {upsellingActive ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                Creating Upsell...
                            </>
                        ) : (
                            <>
                                <TrendingUp className="w-5 h-5 mr-2" />
                                Create Upsell & Get Link
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}