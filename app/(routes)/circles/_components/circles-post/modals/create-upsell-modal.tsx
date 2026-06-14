/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Info, X, Loader2, TrendingUp, DollarSign } from 'lucide-react';
import { FormattedContent } from '@/types/mbSchema';

type ResellModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;
    resellForm: any;
    onResellSubmit: (data: any) => void;
    resellingActive: boolean;
    content: FormattedContent;
    trueCommissionPopover?: string | null;
};

const cleanPrice = (price: string | number | null | undefined): number => {
    if (!price) return 0;
    if (typeof price === 'number') return price;
    // Remove ₦ symbol and commas, then parse
    return parseFloat(price.replace(/[₦,]/g, ''));
};

export default function ResellModal({
    open,
    setOpen,
    resellForm,
    onResellSubmit,
    resellingActive,
    content,
    trueCommissionPopover
}: ResellModalProps) {
    // Calculate final price customer will pay
    const originalPrice = content.salePrice ? cleanPrice(content.salePrice) : typeof content.price === 'number'
        ? content.price
        : cleanPrice(content.price.replace(/[^\d.]/g, ''));

    const commission = typeof content.commissionAmount === 'number'
        ? content.commissionAmount
        : parseFloat(content.commissionAmount?.replace(/[^\d.]/g, '') || '0');

    const isPercentage = content.commissionType?.toLowerCase() !== 'fixed';

    const actualCommission = isPercentage
        ? (commission / 100) * originalPrice
        : commission;

    const finalPrice = originalPrice + actualCommission;
    const platformFee = Math.round(finalPrice * 0.015) + 150;
    const customerPaysTotal = finalPrice + platformFee;

    // Calculate fixedCommission for form
    const fixedCommissionValue = isPercentage
        ? (commission / 100) * originalPrice
        : commission;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
                className='p-0 max-h-[90vh] w-[95%] overflow-hidden max-w-md! bg-white dark:bg-zinc-900 flex flex-col'
            >
                {/* Header */}
                <div className='shrink-0 bg-linear-to-r from-blue-500 to-cyan-600 dark:from-blue-600 dark:to-cyan-700 px-5 py-4 text-white'>
                    <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                            <DialogTitle className='font-inter text-xl font-bold mb-1 flex items-center gap-x-2'>
                                <TrendingUp className='size-6' />
                                Create Resell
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
                    <Form {...resellForm}>
                        <form
                            id="resell-form"
                            onSubmit={resellForm.handleSubmit(onResellSubmit)}
                            className="space-y-5 w-full">
                            <input type="hidden" {...resellForm.register("contentId")} />
                            <input type="hidden" {...resellForm.register("resellerId")} />
                            <input type="hidden" {...resellForm.register("commissionType")} />
                            <input type="hidden" value={fixedCommissionValue} {...resellForm.register("fixedCommission")} />

                            {/* Original Price Display */}
                            <div className='bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 border border-gray-200 dark:border-zinc-700'>
                                <div className='flex items-center justify-between'>
                                    <div>
                                        <p className='text-xs text-gray-600 dark:text-gray-400 font-medium'>Vendor Price</p>
                                        <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>₦{originalPrice.toLocaleString()}</p>
                                    </div>
                                    <div className='bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full'>
                                        <DollarSign className='size-6 text-blue-600 dark:text-blue-400' />
                                    </div>
                                </div>
                            </div>

                            {/* Commission Display */}
                            <FormField
                                control={resellForm.control}
                                name="commission"
                                render={({ field }) => {
                                    const commissionValue = typeof field.value === 'number'
                                        ? field.value
                                        : parseFloat(String(field.value).replace(/[^\d.]/g, '')) || 0;

                                    const displayValue = content.commissionType === 'Fixed'
                                        ? `₦${commissionValue.toLocaleString()}`
                                        : `${commissionValue}%`;

                                    return (
                                        <FormItem>
                                            <FormLabel className='font-instrument text-sm font-semibold flex items-center gap-1.5'>
                                                {content.commissionType.toLowerCase() === 'fixed'
                                                    ? 'Your Commission (₦)'
                                                    : 'Your Commission (%)'}
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <Info className='size-4 cursor-pointer text-gray-400 hover:text-gray-600' />
                                                    </PopoverTrigger>
                                                    <PopoverContent className='text-xs'>
                                                        Your earnings from each resale
                                                    </PopoverContent>
                                                </Popover>
                                            </FormLabel>
                                            <FormControl>
                                                <div className="bg-gray-50 dark:bg-zinc-800 rounded-md px-3 py-2 border border-gray-300 dark:border-zinc-700 text-lg font-semibold text-gray-900 dark:text-white">
                                                    {displayValue}
                                                </div>
                                            </FormControl>
                                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                                You earn {`₦${actualCommission.toLocaleString()}`} per sale
                                            </p>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />

                            {/* Final Price Breakdown */}
                            <div className='bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800 space-y-3'>
                                <div className='flex items-center justify-between'>
                                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>Vendor Price:</span>
                                    <span className='text-sm font-semibold text-gray-900 dark:text-white'>₦{originalPrice.toLocaleString()}</span>
                                </div>
                                <div className='flex items-center justify-between'>
                                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>Commission:</span>
                                    <span className='text-sm font-semibold text-blue-600 dark:text-blue-400'>₦{actualCommission.toLocaleString()}</span>
                                </div>
                                <div className='flex items-center justify-between bg-white/50 dark:bg-black/20 p-2 rounded'>
                                    <span className='text-xs text-gray-600 dark:text-gray-400'>Platform Fee (1.5% + ₦150):</span>
                                    <span className='text-xs font-semibold text-gray-700 dark:text-gray-300'>₦{platformFee.toLocaleString()}</span>
                                </div>
                                <div className='border-t border-blue-200 dark:border-blue-700 pt-3 flex items-center justify-between'>
                                    <span className='text-sm font-bold text-gray-900 dark:text-white'>Total Customer Pays:</span>
                                    <span className='text-lg font-bold text-green-600 dark:text-green-400'>₦{customerPaysTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Info Box */}
                            <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-900 dark:text-blue-100'>
                                <div className='flex gap-2'>
                                    <Info className='size-5 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5' />
                                    <div>
                                        <p className='font-semibold mb-1'>How it works</p>
                                        <p className='text-xs leading-relaxed'>
                                            Customers buy through your resell link. You earn ₦{actualCommission.toLocaleString()} per sale, and the vendor gets ₦{originalPrice.toLocaleString()}.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </Form>
                </div>

                {/* Fixed Footer */}
                <div className='shrink-0 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 px-5 py-4'>
                    <Button
                        type="submit"
                        form="resell-form"
                        className='w-full h-12 text-base font-semibold'
                        disabled={resellingActive}
                    >
                        {resellingActive ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                Creating Resell...
                            </>
                        ) : (
                            <>
                                <TrendingUp className="w-5 h-5 mr-2" />
                                Create Resell & Get Link
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}