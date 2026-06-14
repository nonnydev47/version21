"use client"

import CirclesFooterSidebar from "@/app/(routes)/circles/_components/circles-footer-sidebar";
import CirclesMainNav from "@/app/(routes)/circles/_components/circles-main-nav";
import CirclesSidebar from "@/app/(routes)/circles/_components/circles-sidebar";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export default function CirclesInnerLayout({ children }: {
    children: ReactNode;
}) {
    const pathname = usePathname()
    const isCheckOut = pathname.startsWith('/circles/checkout') || pathname.startsWith('/dashboard');

    const isNotifications = pathname.startsWith('circles/notifications') || pathname.startsWith('circles/messages');

    return (
        <div className={cn("relative")}>
            {/* Top Navbar – web only */}
            <div className="sm:pl-19.5 fixed top-0 inset-x-0 z-1000 circlesBottomNav">
                <CirclesMainNav />
            </div>

            <div className={cn("flex w-full max-w-8xl mx-auto relative",)}>
                {/* Left Sidebar */}
                <div className={cn(isCheckOut && "hidden sm:block relative z-1001")}>
                    <CirclesFooterSidebar
                    />
                </div>

                {/* Main content */}
                <main className={cn("flex-1 sm:ml-19.5 lg:mr-84 px-2 375:px-4 md:px-6 lg:px-4 xlg:px-5 xxlg:px-6 pt-4 md:pt-6 bg-gray-600/40 dark:bg-gray-700/30 min-h-screen", (isCheckOut) ? "pb-0 overflow-y-hidden" : "pb-24 sm:pb-4")}>
                    {children}
                </main>

                {/* Right Sidebar (Ads) */}
                <aside className="hidden lg:block w-84 shrink-0 fixed top-18 right-0 bottom-0 border-l border-white/10 dark:border-white/5 px-3 bg-mbGray pb-4 circlesBottomNav">
                    <CirclesSidebar />
                </aside>
            </div>
        </div>
    );
}