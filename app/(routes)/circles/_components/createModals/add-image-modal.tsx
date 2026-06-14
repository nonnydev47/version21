"use client";

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CustomDialogClose } from "@/components/custom-ui/dialogCustomClose";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState } from "react";
import { X } from "lucide-react";
import Image from "next/image";

interface Props {
    isOpen: boolean;
    onClose: (value: boolean) => void;

    imageFiles: File[];
    setImageFiles: (files: File[]) => void;

    videoFile: File | null;
    setVideoFile: (file: File | null) => void;

    imagePreviews: string[];
    setImagePreviews: (previews: string[]) => void;
}

export const ImagePickerModal = ({
    isOpen,
    onClose,
    imageFiles,
    setImageFiles,
    videoFile,
    setVideoFile,
    imagePreviews,
    setImagePreviews,
}: Props) => {

    const [tempFiles, setTempFiles] = useState<File[]>([]);
    const [tempPreviews, setTempPreviews] = useState<string[]>([]);
    const [tempVideo, setTempVideo] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const currentImages = [...tempFiles];
        const currentPreviews = [...tempPreviews];

        const newImages: File[] = [];
        const newPreviews: string[] = [];

        let videoFound: File | null = null;
        let rejectedCount = 0;

        files.forEach((file) => {
            if (file.type.startsWith("video/")) {
                videoFound = file;
                return;
            }

            if (file.type.startsWith("image/")) {
                if (currentImages.length + newImages.length >= 5) {
                    rejectedCount++;
                    return;
                }

                const previewUrl = URL.createObjectURL(file);
                newImages.push(file);
                newPreviews.push(previewUrl);
            }
        });

        if (rejectedCount > 0) {
            toast.error(`Maximum of 5 images allowed. ${rejectedCount} image${rejectedCount > 1 ? 's' : ''} not added.`);
        } else if (newImages.length > 0) {
            toast.success(`${newImages.length} image${newImages.length > 1 ? 's' : ''} added`);
        }

        if (videoFound) {
            setTempVideo(videoFound);
            toast.success("Video updated");
        }

        setTempFiles([...currentImages, ...newImages]);
        setTempPreviews([...currentPreviews, ...newPreviews]);
    };

    const deleteImage = (index: number) => {
        const updatedFiles = [...tempFiles];
        const updatedPreviews = [...tempPreviews];

        updatedFiles.splice(index, 1);
        updatedPreviews.splice(index, 1);

        setTempFiles(updatedFiles);
        setTempPreviews(updatedPreviews);
    };

    const handleSave = () => {
        if (tempFiles.length < 1) {
            toast.error("An image is needed to create content");
            return;
        }

        if (tempVideo) {
            setVideoFile(tempVideo);
        }

        // SAVE IMAGES
        if (tempFiles.length >= 0) {
            setImageFiles(tempFiles);
            setImagePreviews(tempPreviews);
        }

        if (tempFiles.length < 1) {
            toast.error("No valid media selected.");
            return;
        }

        onClose(false);
        toast.success("Media updated");
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="
                   bg-linear-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70 border border-green-500 
                    text-white shadow-xl rounded-2xl p-4! pt-0! max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] z-1000
                "
            >
                <div className='absolute right-1 top-1'>
                    <CustomDialogClose />
                </div>

                <DialogHeader className="pt-8">
                    <div className="flex justify-between items-center">
                        <DialogTitle className="text-white/90 text-xl font-inter font-semibold text-left pl-2">
                            Upload Media
                        </DialogTitle>
                    </div>
                </DialogHeader>

                <div className="mt-6 space-y-6 xs:px-2">
                    <Label
                        htmlFor="picker"
                        className="
                            w-full 
                            py-4 
                            rounded-xl 
                            flex items-center justify-center 
                            bg-black/40 
                            text-white/90 
                            border border-white/10 
                            cursor-pointer 
                            transition 
                            hover:bg-white/5 
                            hover:border-neon-green/40 
                            hover:text-neon-green
                            backdrop-blur-md
                        "
                    >
                        Select Image / Video
                    </Label>

                    <input
                        key={tempFiles.length}
                        id="picker"
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    <div className="max-h-60 px-3 overflow-y-auto scrollbar-thin">

                        {/* IMAGE PREVIEW ROW (scrollable, max 6) */}
                        {tempPreviews.length > 0 && (
                            <div>
                                <h3 className="bold font-inter text-sm">Image Previews</h3>

                                <div className="flex gap-3 mt-4 overflow-x-auto card-scrollbar pl-1 pb-1 ">
                                    {tempPreviews.map((src, i) => (
                                        <div key={i} className="relative shrink-0">
                                            <Image
                                                src={src}
                                                alt="media preview"
                                                className="rounded-lg border border-white/10 h-24 object-cover object-center w-24"
                                                height={100}
                                                width={100}
                                            />

                                            {/* DELETE BUTTON */}
                                            <button
                                                onClick={() => deleteImage(i)}
                                                className="absolute top-2 right-2 bg-black/80 rounded-full p-1"
                                            >
                                                <X size={14} className="text-white" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* VIDEO PREVIEW */}
                        {tempVideo && (
                            <div className="mt-4">
                                <h3 className="bold font-inter text-sm mb-4">Video Preview</h3>
                                <video
                                    className="rounded-lg border border-white/10"
                                    src={URL.createObjectURL(tempVideo)}
                                    controls
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex border-t pt-3 justify-end gap-3 mt-6">
                        <Button
                            variant="ghost"
                            onClick={() => onClose(false)}
                            className="text-white/50 hover:text-white hover:bg-neutral-800"
                        >
                            Cancel
                        </Button>

                        <Button
                            onClick={handleSave}
                            disabled={tempFiles.length < 1}
                            className="
                                bg-neon-green text-black 
                                hover:bg-neon-green/80 font-semibold
                            "
                        >
                            Save
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
