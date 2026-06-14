'use client'

import { useEffect, useState } from 'react'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from '@/components/ui/carousel'
import type { CarouselApi } from '@/components/ui/carousel'
import Image from 'next/image'
import { motion } from 'framer-motion'

interface AutoCarouselProps {
    slides: {
        src: string
        alt?: string
        title?: string
        desc?: string
    }[]
    interval?: number
    className?: string
    autoPlay?: boolean
}

export const AutoCarousel = ({
    slides,
    interval = 4000,
    className = '',
    autoPlay = true,
}: AutoCarouselProps) => {
    const [api, setApi] = useState<CarouselApi | null>(null)
    const [paused, setPaused] = useState(false)

    useEffect(() => {
        if (!autoPlay || !api || paused) return
        const id = setInterval(() => api.scrollNext(), interval)
        return () => clearInterval(id)
    }, [api, paused, interval, autoPlay])

    return (
        <div
            className={`relative w-full max-w-7xl mx-auto ${className}`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <Carousel setApi={setApi} opts={{ loop: true, duration: 900 }}>
                <CarouselContent className="flex items-stretch justify-center">
                    {slides.map((slide, i) => (
                        <CarouselItem
                            key={i}
                            className="
                w-full sm:basis-1/2 lg:basis-1/3 
                px-2 flex flex-col items-center text-center space-y-4 sm:space-y-5
              "
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.96 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                                className="
                  relative w-full
                  h-[160px] sm:h-[220px] md:h-[260px] lg:h-[280px]
                  overflow-hidden rounded-2xl
                  border border-white/10 dark:border-white/5
                  shadow-[0_0_20px_rgba(0,0,0,0.25)] dark:shadow-[0_0_25px_rgba(0,255,135,0.1)]
                  bg-background dark:bg-background
                "
                            >
                                <Image
                                    src={slide.src}
                                    alt={slide.alt || `slide-${i}`}
                                    fill
                                    className="object-cover object-center transition-transform duration-700 hover:scale-105"
                                    priority={i === 0}
                                />
                            </motion.div>

                            {(slide.title || slide.desc) && (
                                <div className="relative z-10 max-w-xs mx-auto px-3 sm:px-0">
                                    {slide.title && (
                                        <h3 className="font-inter font-extrabold text-base sm:text-lg md:text-xl text-foreground dark:text-white">
                                            {slide.title}
                                        </h3>
                                    )}
                                    {slide.desc && (
                                        <p className="font-instrument font-semibold text-green-400 mt-1 text-sm sm:text-base">
                                            {slide.desc}
                                        </p>
                                    )}
                                </div>
                            )}
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </div>
    )
}
