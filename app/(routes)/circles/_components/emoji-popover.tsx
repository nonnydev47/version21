'use client'

import React, { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmojiOption {
    type: string
    icon: string
    label: string
}

interface EmojiPopoverProps {
    selectedEmoji: string | null
    emojiCount?: number
    emojiOptions: EmojiOption[]
    onEmojiChange: (emoji: EmojiOption) => void
}

export const EmojiPopover: React.FC<EmojiPopoverProps> = ({
    selectedEmoji,
    emojiCount,
    emojiOptions,
    onEmojiChange,
}) => {
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/95 dark:bg-purple-600/50 backdrop-blur-sm",
                        "hover:bg-purple-600 dark:hover:bg-purple-700 transition-colors shadow-lg cursor-pointer"
                    )}
                >
                    {selectedEmoji ? (
                        <span className="text-sm">{emojiOptions.find(e => e.type === selectedEmoji)?.icon}</span>
                    ) : (
                        <Heart className="w-4 h-4 text-white" />
                    )}

                    <span className="text-xs font-bold text-white">{emojiCount || '—'}</span>
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-auto p-3 bg-white dark:bg-gray-900"
                align="start"
                side="top"
            >
                <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                        {emojiOptions.map((emoji) => (
                            <button
                                key={emoji.type}
                                onClick={() => {
                                    onEmojiChange(emoji)
                                    setOpen(false)
                                }}
                                className="text-2xl transition-all hover:scale-110"
                                title={emoji.label}
                            >
                                {emoji.icon}
                            </button>
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
