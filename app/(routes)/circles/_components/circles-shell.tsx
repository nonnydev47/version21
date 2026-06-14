// app/(routes)/circles/_components/circles-shell.tsx
"use client";

import React, { useState } from "react";
import { RootUser } from "@/lib/server/getUserCached";
import CirclesLeftNav from "./circles-left-nav";
import CirclesContent from "./circles-content";
import CirclesRightSidebar from "./circles-right-sidebar";
import CirclesSearchBar from "./circles-search-bar";
import { FormattedContent } from "@/types/mbSchema";

interface CirclesShellProps {
    initialContents: FormattedContent[];
    initialNextCursor: string | null;
    currentUserId: string | null;
    rootUser: RootUser | null;
    error?: string;
}

export default function CirclesShell({
    initialContents,
    initialNextCursor,
    currentUserId,
    rootUser,
    error,
}: CirclesShellProps) {
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<"all" | "commercial" | "social" | 'polls'>("all");

    return (
        <div className="flex w-full min-h-screen">

            {/* ── Left nav — sticky, doesn't scroll ───────────────────────── */}
            <aside className="hidden md:flex md:w-56 lg:w-60 shrink-0">
                <div className="sticky top-18 h-[calc(100vh-4rem)] flex flex-col border-r border-gray-100 pt-4 pb-6 px-2 w-full bg-[#e3ede9] overflow-hidden">
                    <CirclesLeftNav rootUser={rootUser} />
                </div>
            </aside>

            {/* ── Center — normal page flow, browser scrolls this ─────────── */}
            <main className="flex-1 min-w-0 flex flex-col">
                <div className="sticky top-18 z-20">
                    <CirclesSearchBar
                        search={search}
                        onSearch={setSearch}
                        activeFilter={activeFilter}
                        onFilter={setActiveFilter}
                    />
                </div>

                {/* Feed content — grows naturally, browser scrolls */}
                <div className="pt-6 375:px-1 xs:px-2">
                    <CirclesContent
                        initialContents={initialContents}
                        initialNextCursor={initialNextCursor}
                        currentUserId={currentUserId}
                        searchQuery={search}
                        rootUser={rootUser}
                        activeFilter={activeFilter}
                        error={error}
                    />
                </div>
            </main>

            {/* ── Right sidebar — sticky, doesn't scroll ───────────────────── */}
            <aside className="hidden lg:flex lg:w-72 shrink-0">
                <div className="sticky top-16 h-[calc(100vh-4rem)] flex flex-col border-l border-gray-100 py-4 px-4 gap-4 w-full overflow-y-auto bg-[#e3ede9] ">
                    <CirclesRightSidebar currentUserId={currentUserId} />
                </div>
            </aside>
        </div>
    );
}