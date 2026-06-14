'use client'

import useSWR from "swr"

export interface DealEarnings {
    earned: number
    expected: number
}

export interface EarningsTotals {
    earned: number;
    expected: number;
    expectedCount: number;
}

export interface EarningsOverview {
    referral: Breakdown;
    affiliate: Breakdown;
    resells: Breakdown;
    upsells: Breakdown;
    sales: Breakdown;
    totals: EarningsTotals
}

export interface UseFetchEarningsResult {
    data: EarningsOverview | undefined
    isLoading: boolean
    isError: boolean
    error: Error
    refresh: () => Promise<EarningsOverview | undefined>
}

export interface Breakdown {
    completed: number
    pending: number
    earned: number
    expected: number
}

async function fetcher<T>(url: string): Promise<T> {
    const res = await fetch(url)

    if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error?.error || "Request failed")
    }

    return res.json()
}

const useFetchEarnings = (pageOwnerId: string | null): UseFetchEarningsResult => {
    const {
        data,
        error,
        isLoading,
        mutate
    } = useSWR<EarningsOverview>(
        pageOwnerId ? `/api/earnings/overview?id=${pageOwnerId}` : null,
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            dedupingInterval: 1000 * 60 * 5
        }
    )

    return {
        data,
        isLoading,
        isError: !!error,
        error,
        refresh: () => mutate()
    }
}

export default useFetchEarnings