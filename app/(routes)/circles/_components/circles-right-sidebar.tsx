// app/(routes)/circles/_components/circles-right-sidebar.tsx
"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Trophy } from "lucide-react";

interface CirclesRightSidebarProps {
    currentUserId: string | null;
}

export default function CirclesRightSidebar({ currentUserId }: CirclesRightSidebarProps) {
    return (
        <>
            {/* ── Resource Pack widget ──────────────────────────────────── */}
            <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-2 ">
                <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-green-50 rounded-xl shrink-0">
                        <Sparkles className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 text-sm">Resource Pack</h4>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                            Boost your content and profile with our premium resource pack.
                        </p>
                    </div>
                </div>
                <Link
                    href="/circles/resource-pack"
                    className="block w-full text-center py-2.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-xl transition-colors duration-150"
                >
                    Get Resource Pack
                </Link>
            </div>

            {/* ── Top Rankings widget ───────────────────────────────────── */}
            <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-4 grow">
                <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-amber-50 rounded-xl shrink-0">
                        <Trophy className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 text-sm">Top Rankings</h4>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                            Discover top-performing content and leading vendors through our ranking insights.
                        </p>
                    </div>
                </div>
                <Link
                    href="/circles/rankings"
                    className="block w-full text-center py-2.5 border border-green-500 text-green-600 hover:bg-green-50 text-sm font-semibold rounded-xl transition-colors duration-150"
                >
                    View Rankings →
                </Link>
            </div>

            {/* ── Suggested tip ─────────────────────────────────────────── */}
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4 text-center">
                <p className="text-xs text-gray-400 leading-relaxed">
                    Flag your message as{" "}
                    <span className="font-medium text-gray-600">&apos;Urgent&apos;</span> to get
                    priority support from the team.
                </p>
            </div>
        </>
    );
}