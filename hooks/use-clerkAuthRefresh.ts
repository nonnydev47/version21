'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { mutate } from 'swr';

export function useClerkAuthRefresh() {
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      // 🔁 refresh the cached data when user signs in
      mutate('/api/check-new-user');
    }
  }, [isSignedIn]);
}
