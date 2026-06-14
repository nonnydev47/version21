import { useState } from 'react';

interface UseFollowReturn {
    loading: boolean;
    error: string | null;
    follow: (userId: string) => Promise<void>;
    unfollow: (userId: string) => Promise<void>;
}

export const useFollowUser = (): UseFollowReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const follow = async (followingId: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/follow-user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ followingId })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to follow');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const unfollow = async (followingId: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/unfollow-user', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ followingId })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to unfollow');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, follow, unfollow };
};