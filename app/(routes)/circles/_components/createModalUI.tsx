/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState, useCallback, memo } from "react";
import { Dialog, DialogClose, DialogContent, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Loader2 } from "lucide-react";
import { createContentCTA } from "@/lib/data";
import { toast } from "sonner";
import { RootUser } from "@/lib/server/getUserCached";
import { useRootUser } from "@/hooks/useRootUser";
import { GlobalStoreModal } from "@/components/custom-ui/global-free-store";
import dynamic from "next/dynamic";
import { useUser } from "@/hooks/use-auth";
import { StoreSuccessModal } from "@/components/custom-ui/store-success-modal";
import { VerificationModal } from "@/components/custom-ui/verification-modal";
import { VerificationSuccessModal } from "@/components/custom-ui/verification-success";

//  Lazy load heavy modals
const EditorModalLazy = dynamic(() => import('./create-editor-modal').then(mod => ({ default: mod.EditorModal })), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    ),
});

interface CreateModalUIProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    userDetails: RootUser;
    isGuest: boolean;
    closeWholeModal: (() => any) | null;
}

const CreateModalUI = memo(function CreateModalUI({
    isOpen,
    onOpenChange,
    userDetails,
    isGuest,
    closeWholeModal
}: CreateModalUIProps) {
    //  Memoize computed values
    const storeStatus = userDetails?.storeSubscriptionStatus?.toLowerCase();
    const hasStore = storeStatus === "active";
    const hasSeenStoreModal = userDetails?.hasSeenStoreModal;
    const isVerified = userDetails?.isVerified || false;
    const verificationStatus = userDetails?.verificationStatus?.toLowerCase();
    const verificationPass = verificationStatus === 'not_started';

    const { isSignedIn } = useUser();
    const { mutateRootUser } = useRootUser();

    const [contentType, setContentType] = useState<null | string>(null);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(!isGuest);
    const [verifiedModal, setVerifiedModal] = useState(false);
    const [startingVerification, setStartingVerification] = useState(false);
    const [plan, setPlan] = useState<string>("");
    const [processing, setProcessing] = useState(false);
    const [storeModal, setStoreModal] = useState(false);
    const [openVerifySuccess, setOpenVerifySuccess] = useState(false);
    const [storeStatusModalOpen, setStoreStatusModalOpen] = useState(false);
    const [storeStatusMessage, setStoreStatusMessage] = useState("");

    const hasShownStoreModal = useRef(false);

    //  Load user details
    useEffect(() => {
        if (isGuest || (userDetails && userDetails.clerkId)) {
            setIsLoading(false);
        }
    }, [userDetails, isGuest]);

    //  Show store status modal
    useEffect(() => {
        if (!userDetails || hasShownStoreModal.current) return;

        const storeStatus = userDetails?.storeSubscriptionStatus || 'inactive';
        if (storeStatus.toLowerCase() === "active" && !userDetails.hasSeenStoreModal) {
            hasShownStoreModal.current = true;
            setStoreStatusMessage("Your store is now active! You can start creating commercial content.");
            setStoreStatusModalOpen(true);
        }
    }, [userDetails]);

    //  Memoize history restoration
    const restorePreviousPage = useCallback(() => {
        if (typeof window === 'undefined') return;

        const returnTo = history.state?.returnTo;
        if (returnTo && returnTo !== window.location.pathname) {
            window.history.replaceState({}, "", returnTo);
        }
    }, []);

    //  Handle browser back button
    useEffect(() => {
        const onPopState = () => {
            onOpenChange(false);
            restorePreviousPage();
        };

        if (isOpen) {
            window.addEventListener("popstate", onPopState);
        }

        return () => {
            window.removeEventListener("popstate", onPopState);
        };
    }, [isOpen, onOpenChange, restorePreviousPage]);

    //  Memoize verify account handler
    const handleVerifyAccountClick = useCallback(() => {
        if (!isSignedIn) {
            toast.error("User not authenticated. Please reload and try again.");
            return;
        }

        if (verificationPass) {
            setVerifiedModal(true);
        } else {
            setOpenVerifySuccess(true);
        }
    }, [isSignedIn, verificationPass]);

    //  Memoize content type handler
    const handleContentTypeClick = useCallback((label: string) => {
        if (isLoading) {
            toast.info("Loading your details...");
            return;
        }

        if (!userDetails && !isGuest) {
            toast.error("We are still loading your profile. Please wait a moment.");
            return;
        }

        if (label === "Commercial") {
            if (!hasStore) {
                toast.error("Please get a store first");
                setStoreModal(true);
                return;
            }

            if (!isVerified) {
                toast.error("Please complete your verification before creating commercial content");
                handleVerifyAccountClick();
                return;
            }
        }

        setContentType(label);
        toast.success(`${label} Content selected`);
        setIsEditorOpen(true);
    }, [isLoading, userDetails, isGuest, hasStore, isVerified, handleVerifyAccountClick]);

    //  Memoize close modal
    const closeModal = useCallback(() => {
        onOpenChange(false);
        restorePreviousPage();
    }, [onOpenChange, restorePreviousPage]);

    //  Memoize checkout handler
    const startPaystackCheckOut = useCallback(async () => {
        if (!userDetails) {
            toast.error('Unauthorized! Please sign in or reload the page');
            return;
        }

        setProcessing(true);

        try {
            const validPlan = plan.toUpperCase();
            const res = await fetch('/api/paystack/initiate-direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userDetails.email,
                    itemsTotal: 10500,
                    sellerId: 'MARKETBLACK',
                    buyerId: userDetails.id,
                    type: validPlan,
                    status: 'Pending',
                    redirectTo: window.location.href,
                    clerkId: userDetails.clerkId,
                }),
            });

            const data = await res.json();
            if (data?.authorization_url) {
                window.location.href = data?.authorization_url;
            } else {
                toast.error('Failed to start checkout');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Something went wrong');
        } finally {
            setProcessing(false);
        }
    }, [userDetails, plan]);

    //  Memoize store modal close
    const handleStoreModalClose = useCallback(async () => {
        setStoreStatusModalOpen(false);

        if (userDetails?.clerkId) {
            try {
                await fetch('/api/users/mark-store-modal-seen', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ clerkId: userDetails.clerkId }),
                });
                await mutateRootUser();
            } catch (error) {
                console.error('Failed to mark store modal as seen:', error);
                toast.error("Couldn't save preference.  It may show again.");
            }
        }
    }, [userDetails?.clerkId, mutateRootUser]);

    //  Memoize verification close
    const handleVerificationClose = useCallback((isOpen: boolean): Promise<void> => {
        return new Promise((resolve) => {
            setOpenVerifySuccess(isOpen);
            resolve();
        });
    }, []);

    //  Don't render if not open
    if (!isOpen) return null;

    return (
        <div>
            <Dialog open={isOpen} onOpenChange={(open) => {
                if (!open) closeModal();
            }}>
                <DialogOverlay className="bg-black/60 fixed inset-0 z-600" />
                <DialogContent className="bg-transparent border-0 h-full w-full max-w-none sm:max-w-none">
                    <div className="absolute left-4 top-4 w-fit font-inter font-bold text-cssWhite text-xl sm:text-2xl z-999 drop-shadow-[0_0_6px_rgba(0,0,0,0.6)]">
                        Create Content
                    </div>

                    {/* CLOSE BUTTON */}
                    <DialogClose asChild>
                        <div
                            className="absolute right-2 top-2 cursor-pointer h-13 w-13 rounded-full bg-black/90 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                            onClick={closeModal}
                        >
                            <X className="size-8" />
                        </div>
                    </DialogClose>

                    <DialogTitle className="sr-only">Create Modal</DialogTitle>

                    {/* LOADING STATE */}
                    {isLoading ? (
                        <div className="absolute bottom-24 sm:bottom-10 right-4 md:right-8 space-y-5">
                            {createContentCTA.map((cta) => (
                                <div
                                    key={cta.label}
                                    className="gap-x-5 text-white flex justify-between items-center font-inter"
                                >
                                    <Button disabled className="opacity-60 cursor-not-allowed">
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Loading...
                                    </Button>

                                    <span className="w-10 h-10 rounded-full justify-center items-center flex bg-white/50 text-black">
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="absolute bottom-24 sm:bottom-10 right-4 md:right-8 space-y-5">
                            {createContentCTA.map((cta) => {
                                const Icon = cta.icon;
                                return (
                                    <div
                                        key={cta.label}
                                        className="gap-x-5 text-white flex justify-between items-center font-inter cursor-pointer group"
                                        onClick={() => handleContentTypeClick(cta.label)}
                                    >
                                        <Button className="group-hover:text-green-500 transition-colors">
                                            {cta.label}
                                        </Button>

                                        <span className="w-10 h-10 rounded-full justify-center items-center flex bg-white text-black group-hover:bg-green-500 group-hover:text-white transition-colors">
                                            <Icon />
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/*  Only render editor when open */}
            {isEditorOpen && !isLoading && (
                <EditorModalLazy
                    isEditorOpen={isEditorOpen}
                    contentType={contentType}
                    onClose={() => setIsEditorOpen(false)}
                    onBack={() => setIsEditorOpen(false)}
                    userDetails={userDetails}
                    closeWholeModal={closeWholeModal}
                />
            )}

            {/*  Conditional modal rendering */}
            {userDetails?.clerkId && verifiedModal && (
                <VerificationModal
                    startingVerification={startingVerification}
                    verifiedModal={verifiedModal}
                    setVerifiedModal={setVerifiedModal}
                    userDetailsId={userDetails.clerkId}
                    setStartingVerification={setStartingVerification}
                />
            )}

            {userDetails?.clerkId && storeModal && (
                <GlobalStoreModal
                    setProcessing={setProcessing}
                    setStoreModal={setStoreModal}
                    storeModal={storeModal}
                    setPlan={setPlan}
                    userDetails={userDetails}
                    processing={processing}
                    setStoreStatusModalOpen={setStoreStatusModalOpen}
                    setStoreStatusMessage={setStoreStatusMessage}
                    mutateRootUser={mutateRootUser}
                    plan={plan}
                    page="product-card"
                    startPaystackCheckOut={startPaystackCheckOut}
                />
            )}

            {hasSeenStoreModal && storeStatusModalOpen && (
                <StoreSuccessModal
                    storeStatusModalOpen={storeStatusModalOpen}
                    setStoreStatusModalOpen={handleStoreModalClose}
                    storeStatusMessage={storeStatusMessage}
                />
            )}

            {openVerifySuccess && (
                <VerificationSuccessModal
                    setStatusModalOpen={handleVerificationClose}
                    statusMessage={userDetails?.verificationStatus || 'not_started'}
                    statusModalOpen={openVerifySuccess}
                    page="provider"
                    userDetailsId={userDetails.id}
                />
            )}
        </div>
    );
}, (prevProps, nextProps) => {
    //  Only re-render if these props change
    return (
        prevProps.isOpen === nextProps.isOpen &&
        prevProps.userDetails?.clerkId === nextProps.userDetails?.clerkId &&
        prevProps.isGuest === nextProps.isGuest
    );
});

export default CreateModalUI;