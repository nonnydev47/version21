"use client";

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";

export const CustomDialogClose = () => {
    return (
        <div className='absolute right-1 top-1'>
            <DialogClose className="cursor-pointer group h-fit hover:bg-white/80 duration-200 transition-transform rounded-lg">
                <X className="stroke-3 text-white/70 hover:text-red-400/80 group-hover:text-red-400/80 duration-200 transition-transform" />
            </DialogClose>
        </div>
    )
}