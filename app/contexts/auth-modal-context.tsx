// contexts/auth-modal-context.tsx
'use client';

import {
    createContext,
    useContext,
    useState,
    useCallback,
    ReactNode,
    useEffect,
    useRef,
} from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';

interface AuthModalContextType {
    openSignIn: () => void;
    openSignUp: () => void;
    closeModals: () => void;
}

const AuthModalContext = createContext<AuthModalContextType | null>(null);

export default function AuthModalProvider({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { isSignedIn, isLoaded } = useAuth();

    const prevIsSignedIn = useRef<boolean | null>(null);
    const hasShownWelcomeToast = useRef(false);

    // Close modals and show toast when user signs in
    useEffect(() => {
        if (!isLoaded) return;

        const wasSignedOut = prevIsSignedIn.current === false;
        const isNowSignedIn = isSignedIn === true;
        const justSignedIn = wasSignedOut && isNowSignedIn;

        prevIsSignedIn.current = isSignedIn;

        if (justSignedIn && !hasShownWelcomeToast.current) {
            toast.success("Welcome back! You're now signed in.", { duration: 3000 });
            hasShownWelcomeToast.current = true;
        }

        if (!isSignedIn) {
            hasShownWelcomeToast.current = false;
        }
    }, [isSignedIn, isLoaded]);

    // Since we no longer use Clerk modals, openSignIn/openSignUp
    // redirect to the auth page preserving the current URL as next param
    const redirectUrl = `${pathname}${searchParams.toString() ? `?${searchParams}` : ''}`;

    const openSignIn = useCallback(() => {
        router.push(`/auth?mode=login&next=${encodeURIComponent(redirectUrl)}`);
    }, [router, redirectUrl]);

    const openSignUp = useCallback(() => {
        router.push(`/auth?mode=signup&next=${encodeURIComponent(redirectUrl)}`);
    }, [router, redirectUrl]);

    const closeModals = useCallback(() => {
        // No-op — navigation-based auth doesn't need explicit close
    }, []);

    return (
        <AuthModalContext.Provider value={{ openSignIn, openSignUp, closeModals }}>
            {children}
        </AuthModalContext.Provider>
    );
}

export function useAuthModal() {
    const context = useContext(AuthModalContext);
    if (!context) {
        throw new Error('useAuthModal must be used within AuthModalProvider');
    }
    return context;
}