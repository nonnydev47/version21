'use client';

import React, { Dispatch, SetStateAction, memo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/hooks/use-auth';

const SignIn = dynamic(
    () => import('@/hooks/use-auth').then((mod) => mod.SignIn),
    {
        loading: () => (
            <div className="flex items-center justify-center p-8 bg-white dark:bg-neutral-900 rounded-lg shadow-lg min-w-75">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ),
        ssr: false,
    }
);

interface ModalSignInProps {
    openSignIn: boolean;
    setOpenSignIn: Dispatch<SetStateAction<boolean>>;
    redirectUrl: string
}

const ModalSignIn = memo(function ModalSignIn({
    openSignIn,
    setOpenSignIn,
    redirectUrl
}: ModalSignInProps) {
    const { isSignedIn, isLoaded } = useUser();

    useEffect(() => {
        if (isLoaded && isSignedIn && openSignIn) {
            setOpenSignIn(false);
        }
    }, [isLoaded, isSignedIn, openSignIn, setOpenSignIn]);

    if (!openSignIn) return null;

    return (
        <Dialog
            open={openSignIn}
            onOpenChange={(open) => {
                setOpenSignIn(open);
            }}
        >
            <DialogContent
                className="max-h-[90dvh] w-[90%] max-w-sm bg-transparent border-0 shadow-none flex justify-center p-0"
                onInteractOutside={(e) => {
                    // ✅ Allow closing by clicking outside
                    console.log('🔵 Clicked outside sign-in modal');
                    setOpenSignIn(false);
                }}
                // ✅ Prevent pointer events from blocking page when closing
                onPointerDownOutside={(e) => {
                    e.preventDefault();
                }}
            >
                <DialogTitle className="sr-only">Sign In</DialogTitle>

                <SignIn
                    routing="virtual"
                    forceRedirectUrl={redirectUrl}
                    signUpUrl="#"
                    appearance={{
                        elements: {
                            rootBox: 'w-full',
                            card: 'shadow-lg',
                        },
                    }}
                />
            </DialogContent>
        </Dialog>
    );
});

export default ModalSignIn;