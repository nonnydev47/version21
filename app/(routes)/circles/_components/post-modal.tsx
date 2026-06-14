"use client"
import { Dialog, DialogClose, DialogContent, DialogOverlay, DialogTitle } from "@/components/ui/dialog"
import Image from "next/image"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { FormattedProduct } from "@/types/schemaTypes"

interface Comment {
    id: string
    user: {
        id: string | undefined
        username: string | undefined
        avatar?: string
    }
    message: string
    timeAgo: string
}

interface PostModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    images: string[]
    comments?: Comment[]
    description?: string
    src?: boolean
    product?: FormattedProduct | null
}

export function PostModal({ open, onOpenChange, images = [], comments = [], description, src, product }: PostModalProps) {
    const [current, setCurrent] = useState(0)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogOverlay className="bg-black/90 fixed z-[9999] inset-0">
                <DialogContent className="p-5 md:p-0 overflow-hidden rounded-none top-0 left-0 w-full h-full z-[9999] translate-0 bg-black/90 flex justify-center items-center max-w-screen!" onInteractOutside={(e) => {
                    e.preventDefault();
                }}>
                    <DialogTitle className="sr-only">Content Modal</DialogTitle>
                    <div className="absolute top-1 right-2 p-1">
                        <DialogClose asChild>
                            <Button size={'icon'} className="bg-white text-red-500 rounded-full hover:bg-cssWhite">
                                <X className="size-8 stroke-4" />
                            </Button>
                        </DialogClose>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 h-[85vh] w-full bg-black/80 max-w-[73rem] rounded-md pt-4">
                        {/* Left: Image gallery */}
                        <div className="w-full h-[85vh] flex flex-col">
                            <div className="relative p-2 bg-gray-700 grow">
                                <div className="w-full h-full relative border-2 border-cssWhite rounded-md">
                                    {images.length > 0 && (
                                        <Image
                                            src={images[current]}
                                            alt="post image"
                                            fill
                                            className="object-cover rounded-md"
                                        />
                                    )}
                                </div>
                            </div>
                            {images.length > 1 && (
                                <div className="flex shrink-0 md:flex-row gap-2 overflow-x-auto p-2 bg-zinc-900">
                                    {images.map((img, idx) => (
                                        <div
                                            key={idx}
                                            className={`relative w-16 h-16 rounded-md overflow-hidden cursor-pointer border ${idx === current ? "border-white" : "border-transparent"}`}
                                            onClick={() => setCurrent(idx)}
                                        >
                                            <Image src={img} alt={`thumbnail-${idx}`} fill className="object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </DialogOverlay>
        </Dialog>
    )
}
