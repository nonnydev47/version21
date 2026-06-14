// components/modals/modal-sign-up. tsx
'use client';

import React, { Dispatch, useState, SetStateAction, useEffect, useRef, memo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { useUser } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

// ✅ Lazy load Clerk SignUp (don't load until modal opens)
const SignUp = dynamic(
    () => import('@/hooks/use-auth').then((mod) => mod.SignUp),
    {
        loading: () => (
            <div className="flex items-center justify-center p-8 bg-white dark:bg-neutral-900 rounded-lg shadow-lg min-w-[300px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ),
        ssr: false,
    }
);

interface ModalSignUpProps {
    openSignUp: boolean;
    setOpenSignUp: Dispatch<SetStateAction<boolean>>;
    setIsTransitioning?: Dispatch<SetStateAction<boolean>>;
}

const ModalSignUp = memo(function ModalSignUp({
    openSignUp,
    setOpenSignUp,
    setIsTransitioning
}: ModalSignUpProps) {
    const { isSignedIn, isLoaded } = useUser();
    const wasSignedIn = useRef(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);

    useEffect(() => {
        if (!isLoaded) return;

        // User just completed sign up
        if (isSignedIn && !wasSignedIn.current && openSignUp) {
            console.log('[ModalSignUp] User signed up, closing modal');
            wasSignedIn.current = true;
            setIsAuthenticating(true);
            setIsTransitioning?.(true);

            setTimeout(() => {
                setOpenSignUp(false);
            }, 1500);
        }

        // Reset when modal closes
        if (!openSignUp) {
            wasSignedIn.current = false;
            setIsAuthenticating(false);
        }
    }, [isSignedIn, isLoaded, openSignUp, setOpenSignUp, setIsTransitioning]);

    // ✅ Memoize interaction handler
    const handleInteractOutside = useCallback((e: Event) => {
        if (isAuthenticating) {
            e.preventDefault();
        } else {
            e.preventDefault();
            setOpenSignUp(false);
        }
    }, [isAuthenticating, setOpenSignUp]);

    // ✅ Don't render dialog content if not open
    if (!openSignUp) return null;

    return (
        <Dialog open={openSignUp} onOpenChange={setOpenSignUp}>
            <DialogContent
                className="max-h-[90dvh] w-[90%] max-w-sm bg-transparent border-transparent border-0 dark:bg-transparent focus:outline-none flex justify-center shadow-none duration-150"
                onInteractOutside={handleInteractOutside}
            >
                <DialogTitle className="sr-only">Sign Up</DialogTitle>
                {isAuthenticating ? (
                    <div className="flex flex-col items-center justify-center gap-4 p-8 bg-white dark:bg-neutral-900 rounded-lg shadow-lg min-w-[300px]">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-gray-600 dark: text-gray-400">
                            Completing sign up...
                        </p>
                    </div>
                ) : (
                    <SignUp
                        routing="virtual"
                        appearance={{
                            elements: {
                                rootBox: "w-full",
                                card: "shadow-lg",
                            },
                        }}
                        fallbackRedirectUrl={
                            typeof window !== 'undefined'
                                ? window.location.pathname + window.location.search
                                : '/'
                        }
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}, (prevProps, nextProps) => {
    // ✅ Only re-render if openSignUp changes
    return prevProps.openSignUp === nextProps.openSignUp;
});

export default ModalSignUp;