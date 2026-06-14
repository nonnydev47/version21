'use client'

import Image from "next/image";
import { useEffect, useState } from "react";

interface DynamicImageProps {
    src: string;
    alt?: string;
    className?: string;
}

export function DynamicImage({
    src,
    alt,
    className,
}: DynamicImageProps) {
    const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

    useEffect(() => {
        if (!src) return;

        const img = new window.Image();
        img.src = src;
        img.onload = () => {
            setDimensions({ width: img.width, height: img.height });
        };
    }, [src]);

    if (!dimensions) {
        // skeleton placeholder while loading
        return (
            <div className={`bg-gray-200 animate-pulse ${className ?? 'w-full h-60 rounded-2xl'}`} />
        );
    }

    return (
        <Image
            src={src ?? '/og-image.png'}
            alt={alt ?? 'image'}
            width={dimensions.width}
            height={dimensions.height}
            className={className}
            quality={75}
            loading='lazy'
            priority={false}
            placeholder={'blur'}
            blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PC9zdmc+"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
    );
}