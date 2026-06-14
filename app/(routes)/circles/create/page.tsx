"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRootUser } from "@/hooks/useRootUser";
import { guestUser } from "@/lib/server/getUserCached";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useUser } from "@/hooks/use-auth";

const CreateModalUI = dynamic(() => import("../_components/createModalUI"), {
    ssr: false,
    loading: () => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-white" />
                <p className="text-white text-sm">Loading editor...</p>
            </div>
        </div>
    ),
});

const CreatePage = memo(function CreatePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isLoaded: supabaseLoaded, isSignedIn } = useUser();
    const { rootUser: userDetails, isLoading: loadingRootUser } = useRootUser();

    const [canOpen, setCanOpen] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);

    // ✅ Get return URL from query params
    const returnUrl = searchParams.get("returnTo") || "/circles";

    useEffect(() => {
        if (!supabaseLoaded) return;

        if (!isSignedIn) {
            setIsRedirecting(true);
            toast.info("Please sign in to create content");
            router.replace("/circles");
            return;
        }

        if (loadingRootUser) return;

        if (!userDetails || !userDetails.clerkId) {
            toast.error("Unable to load user profile.   Please try again.");
            router.replace("/circles");
            return;
        }

        setCanOpen(true);
    }, [supabaseLoaded, isSignedIn, userDetails, loadingRootUser, router]);

    // ✅ Smart close handler with returnTo validation
    const handleClose = useCallback(() => {
        // Validate return URL
        const isValidReturn =
            returnUrl.startsWith("/circles") &&    // Must be within circles
            !returnUrl.startsWith("//") &&         // No protocol-relative URLs
            !returnUrl.includes("://");            // No external URLs

        if (isValidReturn) {
            router.push(decodeURIComponent(returnUrl));
        } else {
            // Fallback to circles if invalid
            router.push("/circles");
        }
    }, [router, returnUrl]);

    if (!supabaseLoaded || loadingRootUser || isRedirecting) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-white" />
                    <p className="text-white text-sm">
                        {isRedirecting ? "Redirecting..." : "Loading... "}
                    </p>
                </div>
            </div>
        );
    }

    if (!canOpen || !userDetails) return null;

    return (
        <CreateModalUI
            isOpen={canOpen}
            onOpenChange={handleClose}
            userDetails={userDetails}
            isGuest={false}
            closeWholeModal={null}
        />
    );
});

export default CreatePage;