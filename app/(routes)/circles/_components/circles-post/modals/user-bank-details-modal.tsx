'use client';

import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, X, ChevronDown, Landmark, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserBankDetailsModalProps } from '@/lib/data';

export default function UserBankDetailsModal({
    open,
    setOpen,
    selectedBank,
    setSelectedBank,
    bankSearch,
    setBankSearch,
    isDropdownOpen,
    setIsDropdownOpen,
    filteredBanks,
    accountNumber,
    setAccountNumber,
    accountName,
    isVerifying,
    isSaving,
    error,
    handleBankSave,
}: UserBankDetailsModalProps) {
    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                setOpen(open);
                if (!open) {
                    setIsDropdownOpen(false);
                    setBankSearch('');
                }
            }}
        >
            <DialogContent
                className='p-0 max-h-[90vh] w-[95%] overflow-hidden max-w-md! bg-white dark:bg-zinc-900 flex flex-col'
            >
                {/* Header */}
                <div className='shrink-0 bg-linear-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 px-5 py-4 text-white'>
                    <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                            <DialogTitle className='font-inter text-xl font-bold mb-1 flex items-center gap-x-2'>
                                <Landmark className='size-6' />
                                Add Bank Details
                            </DialogTitle>
                            <p className='text-sm text-white/90'>
                                Required to receive your earnings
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
                <div className='overflow-y-auto flex-1 px-5 py-4 space-y-5'>
                    {/* Info Banner */}
                    <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4'>
                        <div className='flex gap-3'>
                            <Shield className='size-5 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5' />
                            <div className='text-sm text-blue-900 dark:text-blue-100'>
                                <p className='font-semibold mb-1'>Secure Payment Setup</p>
                                <p className='text-blue-800 dark:text-blue-200'>
                                    Your bank details are encrypted and used only for transferring your earnings from upsells and resells.
                                </p>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
                            <AlertCircle className='size-5 shrink-0 mt-0.5' />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Bank Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="bankSelect" className='font-instrument text-sm font-semibold'>
                            Select Your Bank
                        </Label>
                        <div className="relative bank-dropdown-container">
                            <Input
                                placeholder={selectedBank ? selectedBank.name : 'Search for your bank...'}
                                value={selectedBank ? selectedBank.name : bankSearch}
                                onChange={(e) => {
                                    if (selectedBank) {
                                        setSelectedBank(null);
                                        setBankSearch(e.target.value);
                                    } else {
                                        setBankSearch(e.target.value);
                                    }
                                    setIsDropdownOpen(true);
                                }}
                                onFocus={() => {
                                    setIsDropdownOpen(true);
                                    if (selectedBank) {
                                        setSelectedBank(null);
                                        setBankSearch('');
                                    }
                                }}
                                className="pr-12 h-11"
                            />

                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                                {(bankSearch || selectedBank) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-4 w-4 p-0 hover:bg-transparent"
                                        onClick={() => {
                                            setBankSearch('');
                                            setSelectedBank(null);
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                )}
                                <ChevronDown className="h-4 w-4 text-gray-400" />
                            </div>

                            {isDropdownOpen && !selectedBank && (
                                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl max-h-48 overflow-auto">
                                    {filteredBanks.length > 0 ? (
                                        filteredBanks.map((bank) => (
                                            <div
                                                key={bank.id}
                                                className="px-4 py-3 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 text-sm transition-colors border-b border-gray-100 dark:border-zinc-700 last:border-0"
                                                onClick={() => {
                                                    setSelectedBank(bank);
                                                    setBankSearch('');
                                                    setIsDropdownOpen(false);
                                                }}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-gray-900 dark:text-white">{bank.name}</span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-zinc-700 px-2 py-1 rounded">{bank.code}</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                                            No banks found matching &quot;{bankSearch}&quot;
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Account Number */}
                    <div className="space-y-2">
                        <Label htmlFor="accountNumber" className='font-instrument text-sm font-semibold'>
                            Account Number
                        </Label>
                        <Input
                            id="accountNumber"
                            placeholder="Enter your 10-digit account number"
                            value={accountNumber}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '');
                                if (value.length <= 10) {
                                    setAccountNumber(value);
                                }
                            }}
                            maxLength={10}
                            className="h-11 text-base"
                        />
                    </div>

                    {/* Account Name */}
                    <div className="space-y-2">
                        <Label htmlFor="accountName" className='font-instrument text-sm font-semibold'>
                            Account Name
                        </Label>
                        <div className="relative">
                            <Input
                                id="accountName"
                                placeholder="Account name will appear here"
                                value={accountName}
                                readOnly
                                className={`h-11 text-base ${isVerifying ? 'pr-10 bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-zinc-800'}`}
                            />
                            {isVerifying && (
                                <Loader2 className="w-5 h-5 animate-spin absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600 dark:text-blue-400" />
                            )}
                        </div>
                        {accountName && (
                            <div className='flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg'>
                                <CheckCircle2 className='size-4' />
                                <span className='font-medium'>Account verified successfully</span>
                            </div>
                        )}
                    </div>

                </div>

                {/* Fixed Footer */}
                <div className='shrink-0 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 px-5 py-4'>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isSaving}
                            className="flex-1 h-11"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleBankSave}
                            disabled={!selectedBank || !accountNumber || !accountName || isSaving}
                            className="flex-1 h-11 text-base font-semibold"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Landmark className="w-5 h-5 mr-2" />
                                    Save Bank Details
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}