'use client'

import React, { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface CarouselSlide {
    id: string | number
    image: string
    title?: string
    description?: string
    content?: React.ReactNode
}

interface CarouselProps {
    slides: CarouselSlide[]
    autoPlay?: boolean
    autoPlayInterval?: number
    showControls?: boolean
    slidesPerView?: 1 | 2 | 3
    className?: string
    onEmblaInit?: (emblaApi: any) => void
}

export const CustomCarousel: React.FC<CarouselProps> = ({
    slides,
    autoPlay = false,
    autoPlayInterval = 5000,
    showControls = true,
    slidesPerView = 1,
    className = '',
    onEmblaInit,
}) => {
    const [emblaRef, emblaApi] = useEmblaCarousel(
        { align: 'center', loop: true, skipSnaps: false, dragFree: false },
        autoPlay ? [Autoplay({ delay: autoPlayInterval, stopOnInteraction: true })] : []
    )

    const [prevBtnDisabled, setPrevBtnDisabled] = useState(true)
    const [nextBtnDisabled, setNextBtnDisabled] = useState(true)
    const [selectedIndex, setSelectedIndex] = useState(0)

    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])
    const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi])

    const onSelect = useCallback(() => {
        if (!emblaApi) return
        setSelectedIndex(emblaApi.selectedScrollSnap())
        setPrevBtnDisabled(!emblaApi.canScrollPrev())
        setNextBtnDisabled(!emblaApi.canScrollNext())
    }, [emblaApi])

    useEffect(() => {
        if (!emblaApi) return
        onSelect()
        emblaApi.on('select', onSelect)
        emblaApi.on('reInit', onSelect)
        onEmblaInit?.(emblaApi)
    }, [emblaApi, onSelect, onEmblaInit])

    const slideClass =
        slidesPerView === 1 ? 'basis-[80%] sm:basis-1/2' :
            slidesPerView === 2 ? 'basis-[80%] md:basis-1/2' :
                'basis-full md:basis-1/2 lg:basis-1/3'

    const scrollSnaps = emblaApi?.scrollSnapList() ?? []

    return (
        <>
            <style>{`
        .cc-btn {
          display: flex; align-items: center; justify-content: center;
          width: 2.5rem; height: 2.5rem;
          border-radius: 10px;
          border: 1.5px solid rgba(34,197,94,0.25);
          background: #fff;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          cursor: pointer;
          transition: background 0.18s ease, border-color 0.18s ease,
                      transform 0.18s cubic-bezier(0.34,1.56,0.64,1),
                      box-shadow 0.18s ease;
          color: #374151;
        }
        .cc-btn:hover:not(:disabled) {
          background: #f0fdf4;
          border-color: #22c55e;
          transform: scale(1.08);
          box-shadow: 0 4px 16px rgba(34,197,94,0.18);
        }
        .cc-btn:active:not(:disabled) { transform: scale(0.95); }
        .cc-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        .cc-dot {
          height: 7px; border-radius: 999px;
          background: #d1d5db;
          transition: width 0.3s ease, background 0.3s ease;
          width: 7px; cursor: pointer;
          border: none; padding: 0;
        }
        .cc-dot:hover { background: #86efac; }
        .cc-dot.active { width: 28px; background: #22c55e; }
      `}</style>

            <div className={`relative ${className}`}>

                {/* Controls row */}
                {showControls && (
                    <div className="flex justify-end gap-3 mb-6">
                        <button
                            className="cc-btn"
                            onClick={scrollPrev}
                            disabled={prevBtnDisabled}
                            aria-label="Previous slide"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            className="cc-btn"
                            onClick={scrollNext}
                            disabled={nextBtnDisabled}
                            aria-label="Next slide"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}

                {/* Embla viewport */}
                <div className="overflow-hidden" ref={emblaRef}>
                    <div className="flex -ml-4">
                        {slides.map((slide) => (
                            <div
                                key={slide.id}
                                className={`${slideClass} pl-4 flex-shrink-0`}
                                style={{ maxWidth: '380px' }}
                            >
                                {slide.content ?? (
                                    <div className="rounded-2xl overflow-hidden shadow-md h-full">
                                        <div className="relative w-full h-60 bg-gray-100">
                                            {/* fallback image content */}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Dot indicators */}
                {scrollSnaps.length > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                        {scrollSnaps.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => scrollTo(idx)}
                                className={`cc-dot ${idx === selectedIndex ? 'active' : ''}`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    )
}

export default CustomCarousel