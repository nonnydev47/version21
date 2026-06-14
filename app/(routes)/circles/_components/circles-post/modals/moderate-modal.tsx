'use client'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, Shield, X } from 'lucide-react';
import { useState } from 'react';

type ModerateModalProps = {
    open: boolean;
    setOpen: (v: boolean) => void;
    moderateSelectCTAs: { label: string }[];
    selected: Record<string, { checked: boolean; reason?: string }>;
    toggleSelection: (label: string) => void;
    setReason: (label: string, reason: string) => void;
    handleSave: () => void;
    moderating: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setSelected: (v: any) => void;
};

interface ReasonInputProps {
    label: string;
    value?: string;
    onCommit: (value: string) => void;
}

export default function ModerateModal({
    open,
    setOpen,
    moderateSelectCTAs,
    selected,
    toggleSelection,
    setReason,
    handleSave,
    moderating,
    setSelected
}: ModerateModalProps) {

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className='sm:max-w-md p-0 gap-0 max-h-[90vh] overflow-hidden flex flex-col w-[98vw] max-w-auto xs:max-w-sm' onInteractOutside={(e) => e.preventDefault()}>
                <DialogClose className='absolute right-0 top-0 w-fit bg-red-500/80 rounded-tr-lg text-white/90 hover:bg-white hover:text-red-500 p-1'>
                    <X className='stroke-2 w-5 -5' />
                </DialogClose>

                {/* Header */}
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Shield className="w-6 h-6 text-red-500" />
                        Report Content
                    </DialogTitle>
                    <DialogDescription className="text-sm text-gray-500 dark:text-gray-400">
                        Help us maintain a safe community by reporting inappropriate content
                    </DialogDescription>
                </DialogHeader>

                {/* Warning Banner */}
                <div className="mx-6 mb-4 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="text-amber-900 dark:text-amber-100 font-medium">
                            False reports may result in account restrictions
                        </p>
                        <p className="text-amber-700 dark:text-amber-300 text-xs mt-0.5">
                            Please only report content that violates our community guidelines
                        </p>
                    </div>
                </div>

                {/* Scrollable Content Area */}
                <div className='flex-1 overflow-y-auto px-6 pb-4 scrollbar-thin'>
                    <div className='flex flex-col gap-y-4'>
                        {moderateSelectCTAs.map((cta) => (
                            <div
                                key={cta.label}
                                className={`space-y-3 p-4 rounded-xl border-2 transition-all duration-300 ${selected[cta.label]?.checked
                                    ? 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-900 shadow-md'
                                    : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                    }`}
                            >
                                <div className="flex items-center gap-x-3">
                                    <Checkbox
                                        id={cta.label}
                                        checked={selected[cta.label]?.checked || false}
                                        onCheckedChange={() => toggleSelection(cta.label)}
                                        className='cursor-pointer h-5 w-5'
                                    />
                                    <Label
                                        htmlFor={cta.label}
                                        className="cursor-pointer text-sm font-medium text-gray-900 dark:text-white"
                                    >
                                        {cta.label}
                                    </Label>
                                </div>

                                {selected[cta.label]?.checked && (
                                    <div className="animate-in slide-in-from-top-2 duration-300">
                                        <ReasonInput
                                            key={cta.label}
                                            label={cta.label}
                                            value={selected[cta.label]?.reason}
                                            onCommit={(reason) => setReason(cta.label, reason)}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl border-t border-gray-200 dark:border-gray-800 flex gap-3">
                    <Button
                        onClick={() => { setOpen(false); setSelected({}); }}
                        variant='outline'
                        className='flex-1 cursor-pointer border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                        disabled={moderating}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className='flex-1 cursor-pointer bg-red-600 hover:bg-red-700 text-white disabled:opacity-50'
                        disabled={moderating || Object.values(selected).every(s => !s.checked)}
                    >
                        {moderating ? (
                            <span className="flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Processing...
                            </span>
                        ) : (
                            'Submit Report'
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

const ReasonInput = ({ label, value = '', onCommit }: ReasonInputProps) => {
    const [localReason, setLocalReason] = useState(value);

    return (
        <Textarea
            placeholder="Please provide more details about why you're reporting this..."
            value={localReason}
            onChange={(e) => setLocalReason(e.target.value)}
            onBlur={() => onCommit(localReason)}
            className="resize-none h-24 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-red-500 dark:focus:ring-red-600"
        />
    );
};