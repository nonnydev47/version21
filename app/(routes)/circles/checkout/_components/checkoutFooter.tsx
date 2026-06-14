// app/circles/checkout/checkoutFooter.tsx
'use client'

import { Button } from '@/components/ui/button'
import { Loader, Send } from 'lucide-react'
import React, { useState } from 'react'
import { GoFileMedia } from 'react-icons/go'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { X } from 'lucide-react'
import AutoGrowingTextarea from '@/components/custom-ui/autoGrowingTextArea'

interface CheckOutFooterProps {
    transactionRoomId?: string;
    recipientId?: string;
    senderId?: string;
    onSend: (msg: any) => void;
}

export const CheckOutFooter: React.FC<CheckOutFooterProps> = ({ transactionRoomId, recipientId, senderId, onSend }) => {
    const router = useRouter()
    const [message, setMessage] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        // optimistic message (temp id)
        const optimisticMessage = {
            id: `temp-${Date.now()}`,
            content: message,
            senderId,
            recipientId,
            transactionRoomId,
            createdAt: new Date().toISOString(),
            optimistic: true,
        }

        // immediate UI update via callback
        onSend(optimisticMessage)
        setSendingMessage(true);

        try {
            const response = await fetch("/api/checkout/sendMessage", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(optimisticMessage),
            });
            if (response.ok) {
                setMessage('');
                toast.success('Message sent.');

                // Trigger immediate poll for new messages
                if ((window as any).__pollMessages) {
                    setTimeout(() => (window as any).__pollMessages(), 500);
                }
            } else {
                throw new Error('send failed');
            }
        } catch (err) {
            toast.error('Error sending message');
        } finally {
            setSendingMessage(false);
        }
    };
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Only images are allowed");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be less than 5MB");
            return;
        }

        setSelectedFile(file);

        const reader = new FileReader();
        reader.onload = () => {
            setPreviewImage(reader.result as string);
            setShowPreviewModal(true);
        };
        reader.readAsDataURL(file);
    };

    const resetImageState = () => {
        setPreviewImage(null);
        setSelectedFile(null);
        setShowPreviewModal(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const sendImage = async () => {
        if (!previewImage || !selectedFile) return;

        // Create optimistic message for immediate UI feedback
        const optimisticMessage = {
            id: `temp-${Date.now()}`,
            content: previewImage,
            senderId,
            recipientId,
            transactionRoomId,
            createdAt: new Date().toISOString(),
            status: 'sending',
        };

        // Show in UI immediately
        onSend(optimisticMessage);

        // Close modal for better UX
        setShowPreviewModal(false);
        setSendingMessage(true);

        try {
            const form = new FormData();
            form.append("file", selectedFile);
            form.append("senderId", senderId || "");
            form.append("recipientId", recipientId || "");
            form.append("transactionRoomId", transactionRoomId || "");

            const res = await fetch("/api/checkout/sendImage", {
                method: "POST",
                body: form,
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Image upload failed");
            }

            toast.success("Image sent!");
            resetImageState();
        } catch (err: any) {
            console.error('Image send error:', err);
            toast.error(err.message || "Failed to send image. Please try again.");
            resetImageState();
        } finally {
            setSendingMessage(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full h-[4.5rem] flex items-center gap-x-2 px-3 relative"
        >
            <div className='flex items-center gap-2'>
                <input
                    id='file'
                    ref={fileInputRef}
                    type='file'
                    accept="image/*"
                    className='hidden'
                    onChange={handleFileChange}
                />
                <Label htmlFor='file' className='cursor-pointer'>
                    <Button
                        type='button'
                        size={'icon'}
                        className='bg-white h-10 w-10 shrink-0 text-green-600 hover:text-green-700 hover:bg-green-50 rounded dark:hover:bg-gray-300 dark:bg-gray-200 transition-colors'
                        asChild
                    >
                        <span><GoFileMedia className="w-5 h-5" /></span>
                    </Button>
                </Label>
            </div>

            {/* Image Preview Modal */}
            <Dialog open={showPreviewModal} onOpenChange={(open) => {
                if (!open && !sendingMessage) resetImageState();
            }}>
                <DialogContent className="max-w-lg mx-auto">
                    <DialogHeader className="space-y-2 pb-4">
                        <DialogTitle className="text-xl font-semibold text-center">Preview & Send Image</DialogTitle>
                        <p className="text-sm text-gray-500 text-center">Review your image before sending</p>
                    </DialogHeader>
                    <div className="flex flex-col items-center space-y-6 pb-2">
                        {previewImage && (
                            <div className="w-full bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                                <img
                                    src={previewImage}
                                    alt="Image preview"
                                    className="max-w-full max-h-[400px] mx-auto rounded-lg object-contain shadow-md"
                                />
                            </div>
                        )}
                        {selectedFile && (
                            <div className="text-xs text-gray-500 text-center">
                                {selectedFile.name} • {(selectedFile.size / 1024).toFixed(1)} KB
                            </div>
                        )}
                        <div className="flex items-center gap-3 w-full pt-2">
                            <Button
                                variant="outline"
                                className="flex-1 h-11"
                                disabled={sendingMessage}
                                onClick={resetImageState}
                            >
                                <X className="w-4 h-4 mr-2" />
                                Cancel
                            </Button>
                            <Button
                                className="flex-1 h-11 bg-green-600 hover:bg-green-700 text-white"
                                disabled={sendingMessage}
                                onClick={sendImage}
                            >
                                {sendingMessage ? (
                                    <>
                                        <Loader className="animate-spin w-4 h-4 mr-2" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Send Image
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>


            <div className='flex-1'>
                <AutoGrowingTextarea
                    placeholder='Send a message ...'
                    className='focus-visible:ring-0 border-0 w-full rounded text-sm h-10 dark:text-blackShade'
                    maxHeight='90px'
                    value={message}
                    page='checkout-message'
                    setActionState={setMessage}
                    disabledText={sendingMessage}
                />
            </div>

            <div>
                <Button
                    type='submit'
                    size={'icon'}
                    className='bg-white h-10 w-10 shrink-0 text-blue-500 rounded hover:bg-gray-100 dark:hover:bg-gray-300 dark:bg-gray-200'
                    disabled={sendingMessage}
                >
                    {sendingMessage ? <Loader className='animate-spin' /> : <Send />}
                </Button>
            </div>
        </form>
    )
}

export default CheckOutFooter
