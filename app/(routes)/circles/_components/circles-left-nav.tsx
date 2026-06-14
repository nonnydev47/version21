// app/(routes)/circles/_components/circles-left-nav.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Bell,
    Plus,
    LayoutDashboard,
    PlayCircle,
    Trophy,
} from "lucide-react";
import { RootUser } from "@/lib/server/getUserCached";
import { HiOutlineHome } from "react-icons/hi";
import { BsChatSquare } from "react-icons/bs";
import { FaPlus } from "react-icons/fa";
import { FiUser } from "react-icons/fi";

interface CirclesLeftNavProps {
    rootUser: RootUser | null;
}

export default function CirclesLeftNav({ rootUser }: CirclesLeftNavProps) {
    const pathname = usePathname();

    return (
        <nav className="flex flex-col h-full gap-3 bg-[white] px-[0.6rem] py-[0.8rem] rounded overflow-y-auto">
            {circlesNavLinks.map(({ label, href, icon: Icon }) => {
                const active = pathname === href;
                if (label == 'Create') {
                    return (
                        <>
                            <Link
                                href="/circles/create"
                                className="flex items-center justify-center gap-1 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm transition-colors duration-150 shadow-sm"
                            >
                                <Icon className="w-5 h-5" />
                                <span>{label}</span>
                            </Link>

                            <div className="min-h-4" />
                        </>
                    )
                }
                return (
                    <Link
                        key={href}
                        href={href}
                        className={`
                            relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                            transition-colors duration-150 group
                            ${active
                                ? "bg-green-50 text-green-700"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            }
                        `}
                    >
                        <span className="relative">
                            <Icon className="w-5 h-5" />
                            {/* {badge && (
                                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 bg-green-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                                    {badge}
                                </span>
                            )} */}
                        </span>
                        <span>{label}</span>
                    </Link>
                );
            })}

            {/* Spacer */}
        </nav>
    );
}


const circlesNavLinks = [
    {
        label: "Create",
        icon: FaPlus,
        href: "/create",
    },
    {
        label: "Home",
        icon: HiOutlineHome,
        href: "/circles",
    },
    {
        label: "Messages",
        icon: BsChatSquare,
        href: "/circles/messages",
    },
    {
        label: "Notifications",
        icon: Bell,
        href: "/circles/notifications",
    },
    {
        label: "Profile",
        icon: FiUser,
        href: "/circles/profile",
    },
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
    },
    {
        label: "Leaderboard",
        icon: Trophy,
        href: "/circles/leaderboard",
    },
    {
        label: 'Tutorials',
        icon: PlayCircle,
        href: '/circles/tutorials'
    }
];