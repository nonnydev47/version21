/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback, memo, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { circlesNavLinks, cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useUserCounts } from "@/hooks/useNotifCounts";
import CreateModalUI from "./createModalUI";
import { RootUser } from "@/lib/server/getUserCached";

interface CirclesMobileNavProps {
    userDetails: RootUser | null;
}

const CirclesMobileNav = memo(function CirclesMobileNav({
    userDetails,
}: CirclesMobileNavProps) {
    const { notificationCount, messageCount } = useUserCounts();
    const router = useRouter();
    const pathname = usePathname();

    const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
    const [startCreation, setStartCreation] = useState(false);
    const [showMore, setShowMore] = useState(false);

    const raiseAmount = 0;
    const isGuest = !userDetails || userDetails.id === 'guest'; // ✅ Check for guest
    const moreMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!desktopMoreOpen) return;

        const handleOutsideClick = (e: PointerEvent) => {
            if (
                moreMenuRef.current &&
                !moreMenuRef.current.contains(e.target as Node)
            ) {
                setDesktopMoreOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
        };
    }, [desktopMoreOpen]);

    // Handle browser back button
    useEffect(() => {
        const handlePopState = () => {
            setStartCreation(false);
        };

        if (startCreation) {
            window.addEventListener("popstate", handlePopState);
        }

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, [startCreation]);

    useEffect(() => {
        setDesktopMoreOpen(false);
    }, [pathname]);

    // ✅ Simplified - just open the modal
    const openCreateModal = useCallback(() => {
        if (isGuest) {
            toast.error("Please login to use this feature");
            return;
        }

        setStartCreation(true);
    }, [isGuest]);

    // ✅ Memoize close handler
    const handleModalClose = useCallback(() => {
        setStartCreation(false);

        if (typeof window !== 'undefined') {
            const returnTo = window.history.state?.returnTo;
            if (returnTo && returnTo !== window.location.pathname) {
                window.history.replaceState({}, "", returnTo);
            }
        }
    }, []);

    const prefetchModal = useCallback(() => {
        import("./createModalUI");
    }, []);

    // ✅ Helper to generate profile href
    const profileHref = userDetails?.username
        ? `/circles/profile/${userDetails.username}`
        : "/circles/profile/guest";

    // ✅ Helper to render nav item
    const renderNavItem = (
        link: (typeof circlesNavLinks)[0],
        size: 22 | 24 = 22
    ) => {
        const Icon = link.icon;
        const isCreate = link.label === "Create";
        const isNotifications = link.label === "Notifications";
        const isMessages = link.label === "Messages";
        const isProfile = link.label === "Profile";

        const handleClick = (e: React.MouseEvent) => {
            e.preventDefault();

            if (isCreate) {
                openCreateModal();
            } else if (isProfile) {
                router.push(profileHref);
            } else {
                router.push(link.href);
            }

            // Close "More" menu if opened
            if (showMore) {
                setShowMore(false);
            }
        };

        return (
            <button
                key={link.label}
                onClick={handleClick}
                className="flex flex-col items-center text-white group cursor-pointer relative btn-tap"
                onTouchStart={isCreate ? prefetchModal : undefined}
            >
                <div
                    className={`p-2 rounded-xl transition-all relative ${isCreate
                        ? "bg-green-500 shadow-[0_0_18px_rgba(34,197,94,0.55)]"
                        : "bg-white/10 group-hover:bg-white/20"
                        }`}
                >
                    <Icon size={size} />

                    {/* ✅ Notification Badge */}
                    {isNotifications && notificationCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-blue-500 z-60 text-white text-[10px] rounded-full min-w-[18px] px-1 h-[18px] flex items-center justify-center font-bold shadow-lg">
                            {notificationCount > 99 ? "99+" : notificationCount}
                        </span>
                    )}

                    {/* ✅ Message Badge */}
                    {isMessages && messageCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-blue-500 z-60 text-white text-[10px] rounded-full min-w-[18px] px-1 h-[18px] flex items-center justify-center font-bold shadow-lg">
                            {messageCount > 99 ? "99+" : messageCount}
                        </span>
                    )}
                </div>
                <span className="text-[10px] mt-1 opacity-80">{link.label}</span>
            </button>
        );
    };

    if (pathname.startsWith('/circles/checkout')) {
        return null;
    }

    return (
        <aside>
            {/* CSS for animations */}
            <style>{`
                @keyframes fadeScale {
                    from {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                .fade-scale-enter {
                    animation: fadeScale 0.25s ease-out forwards;
                }

                .fade-scale-exit {
                    opacity: 0;
                    transform: scale(0.9);
                }

                .btn-tap {
                    transition: transform 0.1s ease-out;
                }

                .btn-tap:active {
                    transform: scale(0.85);
                }
            `}</style>

            {/* MOBILE BOTTOM NAV */}
            <div
                className="sm:hidden fixed bottom-0 left-0 right-0 z-900 circlesBottomNav transition-transform duration-400 ease-out"
                style={{
                    transform: showMore ? `translateY(${-raiseAmount}px)` : "translateY(0)",
                }}
            >
                {/* Primary Nav - First 4 items */}
                <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-black/90 backdrop-blur-xl border-t border-white/10">
                    {circlesNavLinks.slice(0, 4).map((link) => renderNavItem(link, 22))}

                    {/* More Button */}
                    <button
                        onClick={() => setShowMore(!showMore)}
                        className="flex flex-col items-center text-white group btn-tap"
                    >
                        <div className="p-2 rounded-xl bg-white/10 group-hover:bg-white/20 transition-colors">
                            {showMore ? <X /> : <Menu size={22} />}
                        </div>
                        <span className="text-[10px] mt-1 opacity-80">
                            {showMore ? "Close" : "More"}
                        </span>
                    </button>
                </div>

                {/* Overflow Nav - Remaining items */}
                <div
                    className={`bg-black/90 backdrop-blur-xl border-t border-white/10 py-2 transition-all duration-300 ${showMore
                        ? "pointer-events-auto fade-scale-enter block"
                        : "pointer-events-none fade-scale-exit hidden"
                        }`}
                >
                    <div className="grid grid-cols-5 gap-4 px-4">
                        {circlesNavLinks.slice(4).map((link) => renderNavItem(link, 24))}
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            {startCreation && userDetails && !isGuest && (
                <CreateModalUI
                    isOpen={startCreation}
                    onOpenChange={handleModalClose}
                    closeWholeModal={handleModalClose}
                    userDetails={userDetails}
                    isGuest={isGuest}
                />
            )}
        </aside>
    );
});

export default CirclesMobileNav;