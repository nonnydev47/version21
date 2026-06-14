'use client'
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Info, X } from 'lucide-react';

type ResellModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;
    resellForm: any;
    onResellSubmit: (data: any) => void;
    resellingActive: boolean;
    content: any;
    trueCommissionPopover: string;
};

export default function ResellModal({ open, setOpen, resellForm, onResellSubmit, resellingActive, content, trueCommissionPopover }: ResellModalProps) {
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()} className='px-4 max-h-[80%] w-[95%] overflow-y-auto max-w-md!'>
                <div className='absolute top-0 right-0 rounded'>
                    <DialogClose asChild>
                        <Button size={'icon'} className='w-fit h-fit p-1'><X /></Button>
                    </DialogClose>
                </div>

                <DialogTitle className='font-inter mb-2 border-b pb-2 flex items-center gap-x-1.5'>
                    Begin your Resell
                    <Popover>
                        <PopoverTrigger>
                            <Info className='size-5 cursor-pointer' />
                        </PopoverTrigger>
                        <PopoverContent className='max-w-[250px] bg-blackShade text-cssWhite font-instrument border-black text-center'>
                            Earn {trueCommissionPopover} when you resell this content to your audience.
                        </PopoverContent>
                    </Popover>
                </DialogTitle>

                <Form {...resellForm}>
                    <form onSubmit={resellForm.handleSubmit(onResellSubmit)} className="space-y-8 w-full px-1 ">
                        <input type="hidden" {...resellForm.register("contentId")} />
                        <input type="hidden" {...resellForm.register("resellerId")} />
                        <input type="hidden" {...resellForm.register("commission")} />
                        <input type="hidden" {...resellForm.register("commissionType")} />

                        <FormField control={resellForm.control} name="originalPrice" render={({ field }) => (
                            <FormItem>
                                <FormLabel className='font-inter'>Product Price</FormLabel>
                                <FormControl><Input {...field} readOnly /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <FormField control={resellForm.control} name="commission" render={({ field }) => (
                            <FormItem>
                                <FormLabel className='font-inter'>{content.commissionType == 'Fixed' ? 'Resell Commission (₦)' : 'Resell Commission (%)'}</FormLabel>
                                <FormControl><Input {...field} readOnly /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <Button type='submit' className='w-full' disabled={resellingActive}>
                            {resellingActive ? 'Creating' : 'Create your Resell'}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}