// hooks/useCachedUser.ts
'use client';

import { useEffect, useState } from 'react';

export function useCachedUser() {
  const { user, isSignedIn, isLoaded } = useUser();
  const [backendUser, setBackendUser] = useState<{
    isNewUser: boolean;
    username: string | null;
    profilePicture: string | null;
  } | null>(null);

  const [backendLoaded, setBackendLoaded] = useState(false);

  useEffect(() => {
    if (isLoaded && isSignedIn && user?.id) {
      fetch('/api/mark-user-not-new')
        .then((res) => res.json())
        .then((data) => {
          setBackendUser(data);
          setBackendLoaded(true);
        })
        .catch(() => setBackendLoaded(true));
    } else if (isLoaded) {
      setBackendLoaded(true);
    }
  }, [isLoaded, isSignedIn, user?.id]);

  return {
    clerkUser: user?.id,
    backendUser,
    isLoaded,
    backendLoaded,
    isSignedIn,
  };
}
