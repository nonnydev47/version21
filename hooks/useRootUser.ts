// hooks/useRootUser.ts
'use client'

import { RootUser } from '@/lib/server/getUserCached'
import useSWR from 'swr'
import { useCallback, useRef, useEffect } from 'react'
import type { MutatorOptions } from 'swr'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'

const fetcher = async (url: string) => {
    const res = await fetch(url)

    if (!res.ok) {
        throw new Error('Failed to fetch user')
    }

    return res.json()
}

type RootUserMutator =
    | RootUser
    | null
    | Promise<RootUser | null>
    | ((current: RootUser | null) => RootUser | null)

export const useRootUser = () => {
    const { isSignedIn } = useAuth()
    const errorToastShown = useRef(false)

    const {
        data,
        mutate,
        isLoading,
        error,
    } = useSWR<RootUser | null>(
        isSignedIn ? '/api/users/raw-data' : null,
        fetcher,
        {
            revalidateOnFocus: true,
            revalidateOnReconnect: true,
            focusThrottleInterval: 600000, // ✅ Don't refetch more than every 10min on focus
            dedupingInterval: 300000, // ✅ Match server cache (5min)
            shouldRetryOnError: true,
            errorRetryCount: 3,
            errorRetryInterval: 2000,

            onErrorRetry: (
                _error,
                _key,
                _config,
                _revalidate,
                { retryCount }
            ) => {
                if (retryCount >= 3) {
                    if (
                        isSignedIn &&
                        !errorToastShown.current
                    ) {
                        errorToastShown.current = true

                        toast.error(
                            'Failed to load your profile. Please try again later.',
                            {
                                action: {
                                    label: 'Retry',
                                    onClick: () => mutate(),
                                },
                                duration: 5000,
                            }
                        )
                    }
                }
            },

            onSuccess: () => {
                errorToastShown.current = false
                // ✅ Optional: Save to localStorage for offline
                if (data) {
                    try {
                        localStorage.setItem('_rootUser_cache', JSON.stringify(data))
                    } catch (e) {
                        console.warn('Failed to save to localStorage', e)
                    }
                }
            },

            onError: (err) => {
                console.error('[useRootUser]', err)
            },
        }
    )

    // ✅ Preload user data on interaction
    useEffect(() => {
        const handleMouseMove = () => mutate()
        // Only preload once
        document.addEventListener('mousemove', handleMouseMove, { once: true })
        return () => document.removeEventListener('mousemove', handleMouseMove)
    }, [mutate])

    const mutateRootUser = useCallback(
        (
            data?: RootUserMutator,
            options?: boolean | MutatorOptions<RootUser | null>
        ) => {
            return mutate(data as any, options)
        },
        [mutate]
    )

    const retryFetch = useCallback(() => {
        toast.info('Refreshing profile...')
        return mutate()
    }, [mutate])

    return {
        rootUser: data ?? null,
        mutateRootUser,
        isLoading,
        error,
        retryFetch,
    }
}