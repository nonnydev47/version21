"use client"

import { useAuthModal } from "@/app/contexts/auth-modal-context"
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const ServerSignIn = () => {
    const { openSignIn } = useAuthModal();

    useEffect(() => {
        openSignIn();
        toast.info("Unauthorized! Please login to view this room.")
    }, [openSignIn])

    return (
        <div className="h-screen w-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <p className="text-sm text-gray-600">Redirecting to sign in...</p>
            </div>
        </div>
    )
}