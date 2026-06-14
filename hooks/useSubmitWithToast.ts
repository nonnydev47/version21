'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function useSubmitWithToast<T>(
  action: (fd: FormData) => Promise<T>,
  successMsg: string,
  redirectUrl?: string
) {
  const router = useRouter();
  return async (fd: FormData): Promise<T | undefined> => {
    try {
      const result = await action(fd);
      toast.success(successMsg);
      if (redirectUrl) router.push(redirectUrl);
      return result;
    } catch (err) {
      const error = err as { message?: string };
      toast.error(error?.message ?? 'Error submitting form');
    }
  };
}
