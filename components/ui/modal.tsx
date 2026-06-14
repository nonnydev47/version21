"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface ModalProps {
    title: string;
    description: string;
    isOpen: boolean;
    onClose: () => void;
    children?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
    title,
    description,
    isOpen,
    onClose,
    children,
}) => {
    const onChange = (open: boolean) => {
        if (!open) {
            onClose();
        }
    };

    return (
        <div className="w-screen relative">
            <Dialog open={isOpen} onOpenChange={onChange}>
                <DialogContent
                    onInteractOutside={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                    }}
                    className="px-4! shadow-none border-transparent"
                >
                    <DialogHeader className="text-left">
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </DialogHeader>
                    <div>{children}</div>
                </DialogContent>
            </Dialog>
        </div>
    );
};
