'use client'

import { useState } from 'react'
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface PageProps {
    trigger: any;
    rating: number;
    onChange: (newRating: number) => void;
    disabled: boolean
}

export default function RatingPopover({
    trigger,
    rating,
    onChange,
    disabled = false,
}: PageProps) {
    const [open, setOpen] = useState(false)

    const handleRatingChange = (value: number) => {
        onChange?.(value)
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild className="cursor-pointer">
                <div className="cursor-pointer">
                    {trigger}
                </div>
            </PopoverTrigger>

            <PopoverContent
                className="w-auto p-3 bg-white dark:bg-gray-900"
                align="start"
                side="top"
            >
                <div className="flex flex-col gap-2">
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                onClick={() => handleRatingChange(n)}
                                disabled={disabled}
                                className={cn(
                                    "text-2xl transition-all hover:scale-110 disabled:opacity-50",
                                    n <= rating ? "text-amber-500" : "text-gray-300"
                                )}
                            >
                                ★
                            </button>
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
