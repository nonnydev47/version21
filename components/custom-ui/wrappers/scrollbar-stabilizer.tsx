"use client";

import { useEffect } from "react";

export function ScrollbarStabilizer() {
    useEffect(() => {
        // Calculate scrollbar width once
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        // Set as CSS variable
        document.documentElement.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);

        // Apply scrollbar-gutter to reserve space
        document.documentElement.style.scrollbarGutter = 'stable';

        document.documentElement.style.backgroundColor = "red"

        return () => {
            document.documentElement.style.scrollbarGutter = '';
        };
    }, []);

    return null;
}