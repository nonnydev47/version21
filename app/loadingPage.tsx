"use client";

import React from "react";
import dynamic from 'next/dynamic'

const LottiePlayer = dynamic(
    () => import('../components/custom-ui/LottiePlayer'),
    { ssr: false }
)

const LoadingPage = () => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#f8f8f8] z-[9999] overflow-hidden">
            {/* Background doodle pattern */}
            <div
                className="absolute inset-0 bg-center bg-repeat opacity-[0.07]"
                style={{
                    backgroundImage: "url('/assets/doodle.png')",
                    backgroundSize: '800px 800px'
                }}
            />

            {/* Loader content */}
            <div className="relative z-10 flex flex-col items-center gap-6">
                <div className="relative h-24 w-24">
                    <LottiePlayer />
                </div>

                <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            className={`dot dot-${i} w-2 h-2 rounded-full bg-gray-400`}
                        />
                    ))}
                </div>

                <div className="text-base font-medium text-gray-600 animate-pulse tracking-wide">
                    Waka jeje, your page dey load...
                </div>
            </div>
        </div>
    );
};

export default LoadingPage;