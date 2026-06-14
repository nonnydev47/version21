"use client";

import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useEffect, useState } from 'react';

interface PageProps {
    url?: string;
}

export default function LottiePlayer({ url }: PageProps) {
    const [lottieData, setLottieData] = useState<string | null>(null);

    useEffect(() => {
        if (url && url !== null) {
            setLottieData(url);
            return;
        }
        fetch('/assets/WalkingPencil.lottie')
            .then(res => res.blob())
            .then(blob => {
                const localUrl = URL.createObjectURL(blob);
                setLottieData(localUrl);
            })
            .catch(err => console.error('Lottie load error:', err));

        return () => {
            if (lottieData) URL.revokeObjectURL(lottieData);
        };
    }, [url, lottieData]);

    if (!lottieData) return <div className="h-24 w-24 animate-pulse bg-gray-200 rounded-full" />;

    return (
        <DotLottieReact
            src={lottieData}
            loop
            autoplay
            className="h-full w-full"
        />
    );
}