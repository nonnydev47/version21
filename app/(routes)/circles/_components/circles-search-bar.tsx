"use client";

import React, { useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

type FilterTab = "all" | "commercial" | "social" | 'polls';

interface CirclesSearchBarProps {
    search: string;
    onSearch: (v: string) => void;
    activeFilter: FilterTab;
    onFilter: (v: FilterTab) => void;
}

const TABS: { label: string; value: FilterTab }[] = [
    { label: "All", value: "all" },
    { label: "Commercial", value: "commercial" },
    { label: "Social", value: "social" },
    { label: "Polls", value: "polls" },
];

export default function CirclesSearchBar({
    search,
    onSearch,
    activeFilter,
    onFilter,
}: CirclesSearchBarProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);

    return (
        <div className="sticky top-0 z-10 bg-[#e3ede9] border-b border-gray-100 px-4 py-3 flex items-center gap-2 shrink-0">
            {/* Search */}
            <div
                className="flex items-center flex-1 gap-2 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 cursor-text transition-colors hover:border-gray-300 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100"
                onClick={() => inputRef.current?.focus()}
            >
                <Search className="w-4 h-4 text-gray-400 shrink-0" />

                <input
                    ref={inputRef}
                    type="text"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search Circles..."
                    className="flex-1 bg-transparent text-[0.8rem] text-gray-700 placeholder:text-gray-400 outline-none min-w-0"
                />
            </div>

            {/* Mobile Filter Icon */}
            <div className="relative lg:hidden">
                <button
                    onClick={() => setOpen((v) => !v)}
                    className={`h-10 w-10 rounded-full border flex items-center justify-center transition-colors ${activeFilter !== "all"
                        ? "bg-green-500 text-white border-green-500"
                        : "bg-gray-100 text-gray-600 border-gray-200"
                        }`}
                >
                    <SlidersHorizontal className="w-4 h-4" />
                </button>

                {open && (
                    <div className="absolute right-0 mt-2 w-40 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
                        {TABS.map(({ label, value }) => (
                            <button
                                key={value}
                                onClick={() => {
                                    onFilter(value);
                                    setOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2 text-sm transition-colors ${activeFilter === value
                                    ? "bg-green-50 text-green-600 font-medium"
                                    : "hover:bg-gray-50 text-gray-600"
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop Pills */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
                {TABS.map(({ label, value }) => (
                    <button
                        key={value}
                        onClick={() => onFilter(value)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ${activeFilter === value
                            ? "bg-green-500 text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    );
}