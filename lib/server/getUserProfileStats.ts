import useSWR from 'swr';

export interface GuestProfile {
    websites: [],
    followers: [],
    following: [],
    connects: [],
    bankDetails: [],
    mediaLinks: [],
    contents: [],
    products: [],
    followsBack: false,
}

export interface ProfileStats {
    websites: string[];
    followers: Array<{ id: string; username: string | null; profilePicture: string | null }>;
    following: Array<{ id: string; username: string | null; profilePicture: string | null }>;
    connects: Array<{ id: string; username: string | null; profilePicture: string | null }>;
    bankDetails: Array<{
        id: string;
        name: string;
        accountNumber: string;
        bankName: string | null;
        bankCode: string;
    }>;
    mediaLinks: Array<{
        id: string;
        socialType: string;
        socialLink: string;
    }>;
    contents: Array<{
        id: string;
        title: string;
        type: string;
        description: string;
        slug: string | null;
        imageLinks: string[];
        price?: number | null;
        salePrice?: number | null;
        palette?: string | null;
        beginTime?: string | null;
        createdAt: string;
        likes: Array<{ id: string }>;
        comments: Array<{ id: string }>;
        pageViews?: Array<{ id: string }>;
        interactions?: Array<{ id: string }>;
        upsells?: Array<{ id: string }>;
        buys?: Array<{ id: string }>;
        resells?: Array<{ id: string }>;
        published?: boolean | null;
    }>;
    products: Array<{
        id: string;
        name: string;
        description: string;
        images: string[];
        quantity: number;
    }>;
    followsBack: boolean;
}

const fetcher = (url: string) => fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch profile stats");
    return res.json();
});

export function useProfileStats(userId: string) {
    const { data, error, isLoading, isValidating, mutate } = useSWR<ProfileStats>(
        `/api/profile/stats?userId=${userId}`,
        fetcher,
        {
            revalidateOnFocus: false,
            dedupingInterval: 120000,
            errorRetryCount: 2,
        }
    );

    return {
        profileStats: data,
        isLoading: isLoading && !data,
        isValidating,
        error,
        mutateProfileStats: mutate,
        isError: !!error,
    };
}