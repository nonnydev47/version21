'use client';

import useSWR from 'swr';
import { useEffect } from 'react';
import { toast } from 'sonner';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useNewUserToast() {
  const { data } = useSWR('/api/check-new-user', fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  useEffect(() => {
    if (data?.isNewUser) {
      const shown = localStorage.getItem('new_user_toast');
      if (!shown) {
        toast.success('🎉 Welcome to MarketBlack!');
        localStorage.setItem('new_user_toast', 'true');
      }
    }
  }, [data]);
}
