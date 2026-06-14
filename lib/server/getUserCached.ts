// lib/server/getUserCached.ts
import prismadb from '@/lib/prismadb'
import { unstable_cache } from 'next/cache'

export type RootUser = {
    id: string
    clerkId: string
    username: string | null
    name: string | null
    profilePicture: string | null
    email: string
    isNewUser: boolean
    isAffiliateParent: boolean
    storeSubscriptionStatus: string | null
    hasBankDetails: boolean
    isVerified: boolean
    location: string | null
    bio: string | null
    hasSeenStoreModal: boolean
    createdAt: Date | null
    hasSeenVerifiedModal: boolean
    verificationStatus: string
    bannerImage: string | null
    refCode: string | null
    websites: string[]
}

// ✅ Separate cache for different data freshness needs
export const getUserCached = async (supabaseId: string) => {
    return unstable_cache(
        async (id: string) => {
            const user = await prismadb.user.findUnique({
                where: { id: id },
                select: {
                    isNewUser: true,
                    username: true,
                    name: true,
                    profilePicture: true,
                    id: true,
                    email: true,
                    bio: true,
                    location: true,
                    clerkId: true,
                    isAffiliateParent: true,
                    storeSubscriptionStatus: true,
                    createdAt: true,
                    websites: true,
                    bankDetails: { select: { id: true } },
                    bannerImage: true,
                    isVerified: true,
                    hasSeenStoreModal: true,
                    hasSeenVerifiedModal: true,
                    verificationStatus: true,
                    refCode: true,
                },
            })

            if (!user) return null

            return {
                id: user.id,
                clerkId: user.clerkId,
                username: user.username,
                name: user.name,
                profilePicture: user.profilePicture,
                email: user.email,
                bio: user.bio,
                isNewUser: user.isNewUser,
                createdAt: user.createdAt,
                isAffiliateParent: user.isAffiliateParent,
                storeSubscriptionStatus: user.storeSubscriptionStatus,
                hasBankDetails: user.bankDetails.length > 0,
                isVerified: user.isVerified,
                hasSeenStoreModal: user.hasSeenStoreModal,
                hasSeenVerifiedModal: user.hasSeenVerifiedModal,
                verificationStatus: user.verificationStatus,
                refCode: user.refCode,
                bannerImage: user.bannerImage,
                location: user.location,
                websites: user.websites,
            } satisfies RootUser
        },
        ['rootUser-cache'],
        {
            tags: [`rootUser-${supabaseId}`],
            revalidate: 5 * 60, // ✅ 5 minutes - balance between freshness & performance
        }
    )(supabaseId)
}

export const guestUser: RootUser = {
    id: "guest",
    clerkId: "guest",
    location: 'Imaginary',
    username: "Guest",
    name: "Guest",
    profilePicture: '/assets/user-avatar.png',
    email: "",
    isNewUser: false,
    isAffiliateParent: false,
    storeSubscriptionStatus: 'inactive',
    hasBankDetails: false,
    isVerified: false,
    createdAt: null,
    hasSeenStoreModal: false,
    bio: 'This Profile does not exist',
    hasSeenVerifiedModal: false,
    bannerImage: '/og-image.png',
    verificationStatus: 'not_started',
    refCode: 'guest',
    websites: [''],
}