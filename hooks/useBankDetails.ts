/* eslint-disable @typescript-eslint/no-explicit-any */
import { RootUser } from '@/lib/server/getUserCached';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { MutatorOptions } from 'swr';

interface Bank {
    id: number;
    name: string;
    code: string;
}

interface UseBankDetailsProps {
    userDetails?: {
        id: string;
        hasBankDetails?: boolean;
    } | null;
    mutateUserDetails: (
        data?: RootUser | Promise<RootUser | null> | ((prev: RootUser | null) => RootUser | null),
        options?: boolean | MutatorOptions<RootUser | null>
    ) => Promise<RootUser | null | undefined>;
}

export function useBankDetails({ userDetails, mutateUserDetails }: UseBankDetailsProps) {
    const [hasBankState, setHasBankState] = useState(false);
    const [banks, setBanks] = useState<Bank[]>([]);
    const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
    const [accountNumber, setAccountNumber] = useState('');
    const [accountName, setAccountName] = useState('');
    const [bankSearch, setBankSearch] = useState('');
    const [isLoadingBanks, setIsLoadingBanks] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [banksFetched, setBanksFetched] = useState(false);

    // Sync hasBankState with userDetails
    useEffect(() => {
        setHasBankState(!!userDetails?.hasBankDetails);
    }, [userDetails?.hasBankDetails]);

    // Fetch banks
    const fetchBanks = useCallback(async () => {
        if (isLoadingBanks || banksFetched) return;

        setIsLoadingBanks(true);
        setError('');

        try {
            const response = await fetch('/api/paystack/banks', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch banks: ${response.statusText}`);
            }

            const data = await response.json();

            if (!Array.isArray(data.banks)) {
                throw new Error('Invalid banks data format');
            }

            setBanks(data.banks);
            setBanksFetched(true);
        } catch (error) {
            console.error('Error fetching banks:', error);
            const errorMsg = 'Failed to load banks. Please try again.';
            setError(errorMsg);
            toast.error(errorMsg);
            setBanksFetched(false);
        } finally {
            setIsLoadingBanks(false);
        }
    }, [isLoadingBanks, banksFetched]);

    // Verify account
    const verifyAccount = useCallback(async () => {
        if (!selectedBank || accountNumber.length !== 10) {
            setAccountName('');
            return;
        }

        setIsVerifying(true);
        setError('');

        try {
            const response = await fetch('/api/paystack/verify-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountNumber,
                    bankCode: selectedBank.code,
                }),
            });

            if (!response.ok) {
                throw new Error('Account verification failed');
            }

            const data = await response.json();
            setAccountName(data.accountName);
            setError('');
        } catch (error) {
            console.error('Error verifying account:', error);
            setError('Invalid account number');
            setAccountName('');
        } finally {
            setIsVerifying(false);
        }
    }, [selectedBank, accountNumber]);

    // Auto-verify when account number is complete
    useEffect(() => {
        if (selectedBank && accountNumber.length === 10) {
            verifyAccount();
        } else {
            setAccountName('');
        }
    }, [selectedBank, accountNumber, verifyAccount]);

    // Reset bank form
    const resetBankForm = useCallback(() => {
        setSelectedBank(null);
        setAccountNumber('');
        setAccountName('');
        setError('');
        setBankSearch('');
    }, []);

    // Save bank details
    const handleBankSave = useCallback(async () => {
        if (!selectedBank || !accountNumber || !accountName) {
            setError('Please complete all fields');
            return false;
        }

        if (!userDetails?.id) {
            setError('User not found');
            return false;
        }

        setIsSaving(true);
        setError('');

        try {
            const response = await fetch('/api/paystack/create-recipient', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountNumber,
                    bankCode: selectedBank.code,
                    accountName,
                    userId: userDetails.id,
                    bankId: String(selectedBank.id),
                    bankName: selectedBank.name,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || 'Failed to save bank details');
            }

            // Update local state
            setHasBankState(true);

            // Refresh user details from server
            await mutateUserDetails();

            toast.success('Bank details saved successfully!');

            // Reset form
            resetBankForm();

            return true;
        } catch (error: any) {
            const errorMessage = error.message || 'Failed to save bank details';
            setError(errorMessage);
            toast.error(errorMessage);
            console.error('Error creating recipient:', error);
            return false;
        } finally {
            setIsSaving(false);
        }
    }, [selectedBank, accountNumber, accountName, userDetails?.id, mutateUserDetails, resetBankForm]);

    // Filter banks based on search
    const filteredBanks = banks.filter(
        (bank) =>
            bank.name.toLowerCase().includes(bankSearch.toLowerCase()) ||
            bank.code.toLowerCase().includes(bankSearch.toLowerCase())
    );

    return {
        hasBankState,
        banks,
        selectedBank,
        accountNumber,
        accountName,
        bankSearch,
        error,
        isLoadingBanks,
        isVerifying,
        isSaving,
        banksFetched,
        filteredBanks,

        setSelectedBank,
        setAccountNumber,
        setAccountName,
        setBankSearch,
        setError,

        fetchBanks,
        verifyAccount,
        handleBankSave,
        resetBankForm,
    };
}