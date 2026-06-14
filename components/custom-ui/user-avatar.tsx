// components/custom-ui/user-avatar.tsx
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { AlertModal } from "./modals/alert-modal";
import { ThemeButton } from "./setTheme";
import { LanguageSwitcher } from "./language-switcher";
import { usePathname, useSearchParams } from "next/navigation";
import {
    User,
    LayoutDashboard,
    Settings,
    HelpCircle,
    LogOut,
    ShieldCheck,
    BadgeCheck,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRootUser } from "@/hooks/useRootUser";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { memo, useCallback, useMemo, useState } from "react";
import { guestUser } from "@/lib/server/getUserCached";
import { VerificationModal } from "./verification-modal";
import { VerificationSuccessModal } from "./verification-success";

interface UserAvatarProps {
    page?: string;
}

export const UserAvatar = memo(function UserAvatar({ page }: UserAvatarProps) {
    const { rootUser, isLoading: loadingRootUser, error, mutateRootUser } = useRootUser();
    const router = useRouter();
    const supabase = createClient();

    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [openAvatar, setOpenAvatar] = useState(false);
    const [openSignOutModal, setOpenSignoutModal] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [openVerifyModal, setOpenVerifyModal] = useState(false);
    const [openVerifySuccess, setOpenVerifySuccess] = useState(false);
    const [startingVerification, setStartingVerification] = useState(false);

    const { user, isLoaded, isSignedIn } = useAuth();

    const avatarData = isSignedIn && rootUser ? rootUser : guestUser;

    const isLoadingState = !isLoaded || (isSignedIn && loadingRootUser);
    const hasFetchError = !!error && isSignedIn;

    const redirectUrl = useMemo(() => {
        const query = searchParams.toString();
        return query ? `${pathname}?${query}` : pathname;
    }, [pathname, searchParams]);

    const avatarUrl = useMemo(
        () => avatarData.profilePicture || "/assets/user-avatar.png",
        [avatarData.profilePicture]
    );

    const avatarFallback = useMemo(
        () => avatarData.username?.[0]?.toUpperCase() || "G",
        [avatarData.username]
    );

    const username = useMemo(() => {
        if (!isSignedIn) return null;
        return avatarData.username?.trim() ? avatarData.username : `User${avatarData.id.slice(0, 4)}`;
    }, [isSignedIn, avatarData.username]);

    const isVerified = useMemo(
        () => avatarData.isVerified || false,
        [avatarData.isVerified]
    );

    const verificationStatus = useMemo(
        () => avatarData.verificationStatus,
        [avatarData.verificationStatus]
    );

    const verificationPass = useMemo(
        () => avatarData.verificationStatus?.toLowerCase() === "not_started",
        [avatarData.verificationStatus]
    );

    const doSignOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        toast.success("Logged out successfully");
        mutateRootUser(guestUser, false);
        router.push("/");
    }, [supabase, mutateRootUser, router]);

    const handleSignOut = useCallback(async () => {
        setOpenAvatar(false);
        setIsSigningOut(true);
        try {
            await doSignOut();
        } catch (error) {
            console.error("Sign out error:", error);
            toast.error("Eeeiii, we have failed to sign you out. Please check your connection and try again.", {
                action: { label: "Retry", onClick: doSignOut },
                duration: 5000,
            });
        }
        finally {
            setOpenSignoutModal(false);
            setIsSigningOut(false);
        }
    }, [doSignOut]);

    const handleVerifyAccountClick = useCallback(() => {
        if (!isSignedIn) {
            toast.error("Oga madam, an error has occurred. Please sign to continue.");
            return;
        }

        if (verificationPass) {
            setOpenVerifyModal(true);
        } else {
            toast.info("Your verification is in progress.");
            setOpenVerifySuccess(true);
        }
    }, [verificationPass, isSignedIn]);

    const handleVerificationClose = useCallback((isOpen: boolean): Promise<void> => {
        return new Promise((resolve) => {
            setOpenVerifySuccess(isOpen);
            resolve();
        });
    }, []);

    return (
        <>
            <div className="absolute">
                <AlertModal
                    isOpen={openSignOutModal}
                    onClose={() => setOpenSignoutModal(false)}
                    onConfirm={handleSignOut}
                    loading={isSigningOut}
                />
            </div>

            {avatarData?.id && (
                <VerificationModal
                    startingVerification={startingVerification}
                    verifiedModal={openVerifyModal}
                    setVerifiedModal={setOpenVerifyModal}
                    userDetailsId={avatarData.id}
                    setStartingVerification={setStartingVerification}
                />
            )}

            <DropdownMenu open={openAvatar} onOpenChange={setOpenAvatar}>
                <DropdownMenuTrigger
                    className={cn(
                        "cursor-pointer bg-white hover:bg-gray-50 dark:bg-gray-50 dark:hover:bg-white rounded-md h-10 w-10 border border-gray-300 dark:border-transparent hover:drop-shadow-sm flex justify-center items-center",
                        isLoadingState &&
                        "animate-pulse border-[#1aff7c]/30 shadow-[0_0_12px_#1aff7c50] pointer-events-none cursor-not-allowed",
                        hasFetchError &&
                        "border-red-500/50 shadow-[0_0_8px_#ff000050]"
                    )}
                >
                    <Avatar className="size-7">
                        <AvatarImage
                            src={isSignedIn ? avatarUrl : "/assets/user-avatar.png"}
                            alt={username ? 'Guest Avatar' : 'User Avatar'}
                        />
                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                    </Avatar>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    avoidCollisions
                    collisionPadding={20}
                    className={cn(
                        "bg-white dark:bg-neutral-900 min-w-60 max-w-[16rem] p-3 rounded-2xl shadow-lg border border-gray-100 dark:border-neutral-800"
                    )}
                >
                    {isSignedIn ? (
                        <>
                            {/* Header */}
                            <div className="flex items-center gap-3 mb-3 px-1">
                                <Avatar className="h-10 w-10 border border-gray-200 dark:border-neutral-700">
                                    <AvatarImage src={avatarUrl} alt={username || 'User Avatar'} />
                                    <AvatarFallback>{avatarFallback}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 font-sans">
                                        {username}
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[140px]">
                                        {avatarData.email}
                                    </p>
                                </div>
                            </div>

                            <DropdownMenuSeparator className="my-2 dark:bg-neutral-700" />

                            {/* Links */}
                            <div className="flex flex-col space-y-1">
                                <DropdownMenuItem asChild>
                                    <Link
                                        href={`/circles/profile/${username}`}
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <User size={16} /> Profile
                                    </Link>
                                </DropdownMenuItem>

                                {page !== "dashboard-nav" && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/dashboard"
                                            className="flex items-center gap-2 text-sm"
                                        >
                                            <LayoutDashboard size={16} /> Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuItem asChild>
                                    <Link
                                        href="/settings"
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <Settings size={16} /> Settings
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuItem asChild>
                                    <Link
                                        href="/helpline"
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <HelpCircle size={16} /> Help & Support
                                    </Link>
                                </DropdownMenuItem>
                            </div>

                            <DropdownMenuSeparator className="my-3 dark:bg-neutral-700" />

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-2">
                                <Button
                                    className="w-full text-sm text-white flex items-center justify-center gap-2"
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => setOpenSignoutModal(true)}
                                >
                                    <LogOut size={15} /> Sign Out
                                </Button>

                                {!isVerified ? (
                                    <Button
                                        className="w-full text-sm flex items-center justify-center gap-2"
                                        size="sm"
                                        variant="outline"
                                        onClick={handleVerifyAccountClick}
                                    >
                                        <ShieldCheck size={15} /> Verify Account
                                    </Button>
                                ) : (
                                    <div className="w-full px-3 py-2 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/50 flex items-center justify-center gap-2">
                                        <BadgeCheck
                                            size={16}
                                            className="text-blue-600 dark:text-blue-400"
                                        />
                                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                            Verified Account
                                        </span>
                                    </div>
                                )}
                            </div>

                            <DropdownMenuSeparator className="my-3 dark:bg-neutral-700" />

                            {/* Footer */}
                            <div className="flex items-center justify-between px-1 pt-1">
                                <ThemeButton />
                                <LanguageSwitcher />
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Logged out state */}
                            <DropdownMenuLabel className="text-gray-800 dark:text-gray-200 pb-1 font-semibold pl-1">
                                Welcome
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="dark:bg-gray-200 mt-1 mb-3" />
                            <div className="px-0.5">
                                <Link href={`/auth?mode=login&next=${encodeURIComponent(redirectUrl)}`} onClick={() => setOpenAvatar(false)}
                                    className="mb-3"
                                >
                                    <Button
                                        size="sm"
                                        className="w-full"
                                    >
                                        Log In
                                    </Button>
                                </Link>

                                <Link href={`/auth?mode=signup&next=${encodeURIComponent(redirectUrl)}`} onClick={() => setOpenAvatar(false)}>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full"
                                    >
                                        Sign Up
                                    </Button>
                                </Link>
                            </div>

                            <DropdownMenuSeparator className="my-3 dark:bg-neutral-700" />
                            <div className="flex items-center justify-between px-1 pt-1">
                                <ThemeButton />
                                <LanguageSwitcher />
                            </div>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <VerificationSuccessModal
                setStatusModalOpen={handleVerificationClose}
                statusMessage={avatarData?.verificationStatus || "Pending"}
                statusModalOpen={openVerifySuccess}
                userDetailsId={avatarData.id}
            />
        </>
    );
});