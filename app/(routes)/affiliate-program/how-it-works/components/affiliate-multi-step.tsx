'use client'

import { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, CheckCircle2, Upload, Plus, Trash2, Loader2, X } from 'lucide-react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import imageCompression from 'browser-image-compression'
import { uploadFile } from '@/lib/uploadSupabase'
import { createClient } from '@/utils/supabase/client'

export function AffiliateApplicationDialog({
    open,
    setOpen,
}: {
    open: boolean
    setOpen: Dispatch<SetStateAction<boolean>>
}) {
    const supabase = createClient();
    const [step, setStep] = useState(0)

    // Social media links + platform labels
    const [links, setLinks] = useState<{ platform: string; url: string }[]>([
        { platform: 'X', url: '' },
    ])

    // Proof upload
    const [proofFiles, setProofFiles] = useState<File[]>([])
    const [proofPreview, setProofPreview] = useState<string[]>([])
    const [selectedRole, setSelectedRole] = useState<'influencer' | 'agency' | null>(null)

    // CAC (for agencies only)
    const [cacNumber, setCacNumber] = useState('')
    const [cacImage, setCacImage] = useState<File | null>(null)
    const [cacPreview, setCacPreview] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleBack = () => {
        if (step === 0) return setOpen(false)
        setStep((s) => s - 1)
    }

    // Limit uploads to max 3 images + deletable
    const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = Array.from(e.target.files || [])
        const combined = [...proofFiles, ...selected].slice(0, 3)

        setProofFiles(combined)
        setProofPreview(combined.map((f) => URL.createObjectURL(f)))
    }

    const removeProofImage = (index: number) => {
        const newFiles = proofFiles.filter((_, i) => i !== index)
        const newPreview = proofPreview.filter((_, i) => i !== index)

        setProofFiles(newFiles)
        setProofPreview(newPreview)
    }

    const handleCacUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setCacImage(file)
            setCacPreview(URL.createObjectURL(file))
        }
    }

    const resetForm = () => {
        setLinks([{ platform: 'X', url: '' }])
        setProofFiles([])
        setProofPreview([])
        setCacNumber('')
        setCacImage(null)
        setCacPreview(null)
        setSelectedRole(null)
        setStep(0)
    }

    const handleSubmitToDatabase = async () => {
        // Missing role (should never happen, but safe)
        if (!selectedRole) {
            toast.error('Please select a role before submitting.')
            return
        }

        // Validate Step 1
        if (links.length === 0) {
            toast.error('Please add at least one social link.')
            return
        }

        if (proofFiles.length === 0) {
            toast.error('Please upload at least one proof image.')
            return
        }

        // Validate Step 2 (Agency only)
        if (selectedRole === 'agency') {
            if (!cacNumber.trim()) {
                toast.error('Please enter your RC number.')
                return
            }

            if (!cacImage) {
                toast.error('Please upload your CAC document.')
                return
            }
        }

        setIsSubmitting(true)

        try {
            // 1) Compress social images
            const compressedSocialImages = await Promise.all(
                proofFiles.map((file) =>
                    imageCompression(file, {
                        maxSizeMB: 1,
                        maxWidthOrHeight: 1920,
                        useWebWorker: true,
                    })
                )
            )

            // 2) Compress CAC image if agency
            let compressedCacImages: File[] = []
            if (selectedRole === 'agency' && cacImage) {
                const compressedCac = await imageCompression(cacImage, {
                    maxSizeMB: 1,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true,
                })
                compressedCacImages = [compressedCac]
            }

            // 3) Upload all images in parallel
            const socialImageUrls = await Promise.all(
                compressedSocialImages.map((img) => uploadFile(img, supabase))
            )
            const cacImageUrls = await Promise.all(
                compressedCacImages.map((img) => uploadFile(img, supabase))
            )
            const socialLinksStrings = links.map((l) => l.url)

            // 4) Prepare payload for API
            const payload = {
                role: selectedRole!,
                socialLinks: socialLinksStrings,
                socialImages: socialImageUrls,
                cacNumber: selectedRole === 'agency' ? cacNumber : null,
                cacImages: selectedRole === 'agency' ? cacImageUrls : [],
            }

            console.log('Payload:', payload)

            // 5) Submit to API
            const res = await fetch('/api/affiliate/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to submit application')
            toast.success('Application submitted successfully!')
            setStep(3)
        } catch (err: any) {
            console.error(err)
            toast.error(err.message || 'Failed to submit application')
        } finally {
            setIsSubmitting(false)
        }
    }

    // Validation
    const step1Valid =
        links.some((l) => l.url.trim().length > 3) && proofFiles.length >= 1

    const step2Valid =
        selectedRole === 'influencer' ||
        (cacNumber.trim().length > 2 && cacImage !== null)

    const progress = selectedRole === 'agency' ? (step / 3) * 100 : (step / 2) * 100

    const nextDisabled =
        (step === 1 && !step1Valid) || (step === 2 && !step2Valid)

    useEffect(() => {
        if (step === 2 && selectedRole === 'influencer') {
            setStep(3)
        }
    }, [step, selectedRole])

    return (
        <>
            <style>{`
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .dialog-content-fade {
                    animation: fade-in-up 0.4s ease-out;
                }

                .scrollbar-thin {
                    scrollbar-width: thin;
                }

                .scrollbar-thin::-webkit-scrollbar {
                    width: 6px;
                }

                .scrollbar-thin::-webkit-scrollbar-track {
                    background: transparent;
                }

                .scrollbar-thin::-webkit-scrollbar-thumb {
                    background: rgba(34, 197, 94, 0.3);
                    border-radius: 3px;
                }

                .scrollbar-thin::-webkit-scrollbar-thumb:hover {
                    background: rgba(34, 197, 94, 0.5);
                }
            `}</style>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-950 to-black backdrop-blur-xl border border-green-500/30 shadow-2xl shadow-green-500/10 text-white max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl p-0">
                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-gray-800 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="p-6 sm:p-8 space-y-6 overflow-y-auto max-h-[calc(90vh-4px)]">
                        {/* Back button */}
                        <button
                            onClick={handleBack}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                        >
                            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />{' '}
                            Back
                        </button>

                        <DialogTitle className="sr-only">Affiliate Application</DialogTitle>

                        {/* STEP 0 — Choose Type */}
                        {step === 0 && (
                            <div className="dialog-content-fade space-y-6">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                                        Choose Your Role
                                    </h2>
                                    <p className="text-gray-400">
                                        Select the option that best describes how you plan to use our
                                        affiliate program.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Influencer Card */}
                                    <button
                                        className="p-6 rounded-xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] hover:border-green-500/40 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300 text-left group"
                                        onClick={() => {
                                            resetForm()
                                            setSelectedRole('influencer')
                                            setStep(1)
                                        }}
                                    >
                                        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-green-400 transition-colors">
                                            Influencer
                                        </h3>
                                        <p className="text-sm text-gray-400">
                                            Ideal for creators, social media personalities, or anyone with
                                            an audience.
                                        </p>
                                    </button>

                                    {/* Agency Card */}
                                    <button
                                        className="p-6 rounded-xl border border-green-500/20 bg-gradient-to-br from-white/5 to-white/[0.02] hover:border-green-500/40 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300 text-left group"
                                        onClick={() => {
                                            resetForm()
                                            setSelectedRole('agency')
                                            setStep(1)
                                        }}
                                    >
                                        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-green-400 transition-colors">
                                            Agency
                                        </h3>
                                        <p className="text-sm text-gray-400">
                                            For teams, marketing agencies, or referrers managing multiple
                                            clients.
                                        </p>
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 1 */}
                        {step === 1 && (
                            <div className="dialog-content-fade space-y-6">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                                        <span className="capitalize">{selectedRole}</span> Details
                                    </h2>
                                    <p className="text-gray-400">
                                        Add the social media platforms where you promote content.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {/* Social links */}
                                    <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-thin pr-2">
                                        {links.map((item, index) => (
                                            <div key={index} className="flex gap-2 items-end">
                                                <div className="flex-shrink-0 w-32">
                                                    <Select
                                                        value={item.platform}
                                                        onValueChange={(value) => {
                                                            const updated = [...links]
                                                            updated[index].platform = value
                                                            setLinks(updated)
                                                        }}
                                                    >
                                                        <SelectTrigger className="bg-white/5 border-white/20 text-white hover:border-green-500/40 focus:border-green-500 transition-colors rounded-lg h-10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="bg-gray-900 border-green-500/30">
                                                            <SelectItem value="X">X (Twitter)</SelectItem>
                                                            <SelectItem value="Instagram">
                                                                Instagram
                                                            </SelectItem>
                                                            <SelectItem value="TikTok">TikTok</SelectItem>
                                                            <SelectItem value="Facebook">Facebook</SelectItem>
                                                            <SelectItem value="YouTube">YouTube</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <Input
                                                    placeholder="https://social.com/yourhandle"
                                                    value={item.url}
                                                    onChange={(e) => {
                                                        const updated = [...links]
                                                        updated[index].url = e.target.value
                                                        setLinks(updated)
                                                    }}
                                                    className="flex-1 bg-white/5 border-white/20 text-white placeholder:text-gray-600 hover:border-green-500/40 focus:border-green-500 h-10"
                                                />

                                                {links.length > 1 && (
                                                    <button
                                                        onClick={() =>
                                                            setLinks(links.filter((_, i) => i !== index))
                                                        }
                                                        className="text-red-400 hover:text-red-300 transition-colors flex-shrink-0 p-2"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() =>
                                            setLinks([...links, { platform: 'X', url: '' }])
                                        }
                                        className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors text-sm font-semibold"
                                    >
                                        <Plus size={18} /> Add Another Link
                                    </button>

                                    {/* Proof Upload */}
                                    <div>
                                        <label className="text-sm font-semibold text-gray-300 mb-3 block">
                                            Upload Proof (max 3 images)
                                        </label>

                                        <div className="border-2 border-dashed border-green-500/30 rounded-xl p-6 text-center hover:border-green-500/50 hover:bg-green-500/5 transition-all duration-300">
                                            <label className="cursor-pointer flex flex-col items-center gap-3">
                                                <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/30">
                                                    <Upload size={24} className="text-green-400" />
                                                </div>
                                                <div>
                                                    <p className="text-white font-semibold text-sm">
                                                        Upload screenshots or media
                                                    </p>
                                                    <p className="text-gray-500 text-xs mt-1">
                                                        PNG, JPG up to 5MB
                                                    </p>
                                                </div>
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleProofUpload}
                                                    disabled={proofFiles.length >= 3}
                                                />
                                            </label>
                                        </div>

                                        {proofPreview.length > 0 && (
                                            <div className="mt-4 grid gap-3 grid-cols-3">
                                                {proofPreview.map((src, i) => (
                                                    <div key={i} className="relative group">
                                                        <img
                                                            src={src}
                                                            alt="proof"
                                                            className="w-full h-32 object-cover rounded-lg border border-green-500/30 group-hover:border-green-500/60 transition-colors"
                                                        />
                                                        <button
                                                            onClick={() => removeProofImage(i)}
                                                            className="absolute top-1 right-1 p-1.5 bg-black/70 hover:bg-black rounded-md transition-colors"
                                                        >
                                                            <X size={14} className="text-red-400" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    onClick={() => setStep(2)}
                                    disabled={nextDisabled}
                                    className="w-full bg-green-500 hover:bg-green-600 text-black font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </Button>
                            </div>
                        )}

                        {/* STEP 2 — Agency Only */}
                        {step === 2 && selectedRole === 'agency' && (
                            <div className="dialog-content-fade space-y-6">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                                        Agency Details
                                    </h2>
                                    <p className="text-gray-400">
                                        Provide your RC number and CAC document for verification.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {/* RC Number */}
                                    <div>
                                        <label className="text-sm font-semibold text-gray-300 mb-2 block">
                                            RC Number
                                        </label>
                                        <Input
                                            placeholder="Enter your RC number"
                                            value={cacNumber}
                                            onChange={(e) => setCacNumber(e.target.value)}
                                            className="bg-white/5 border-white/20 text-white placeholder:text-gray-600 hover:border-green-500/40 focus:border-green-500"
                                        />
                                    </div>

                                    {/* CAC Upload */}
                                    <div>
                                        <label className="text-sm font-semibold text-gray-300 mb-3 block">
                                            CAC Document
                                        </label>

                                        <div className="border-2 border-dashed border-green-500/30 rounded-xl p-6 text-center hover:border-green-500/50 hover:bg-green-500/5 transition-all duration-300">
                                            <label className="cursor-pointer flex flex-col items-center gap-3">
                                                <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/30">
                                                    <Upload size={24} className="text-green-400" />
                                                </div>
                                                <div>
                                                    <p className="text-white font-semibold text-sm">
                                                        Upload CAC Document
                                                    </p>
                                                    <p className="text-gray-500 text-xs mt-1">
                                                        PNG, JPG up to 5MB
                                                    </p>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleCacUpload}
                                                />
                                            </label>
                                        </div>

                                        {cacPreview && (
                                            <div className="mt-4 relative inline-block">
                                                <img
                                                    src={cacPreview}
                                                    alt="CAC"
                                                    className="h-40 w-40 object-cover rounded-lg border border-green-500/30"
                                                />
                                                <button
                                                    onClick={() => {
                                                        setCacImage(null)
                                                        setCacPreview(null)
                                                    }}
                                                    className="absolute top-1 right-1 p-1.5 bg-black/70 hover:bg-black rounded-md transition-colors"
                                                >
                                                    <X size={14} className="text-red-400" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    onClick={handleSubmitToDatabase}
                                    disabled={nextDisabled || isSubmitting}
                                    className="w-full bg-green-500 hover:bg-green-600 text-black font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={18} className="mr-2 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        'Submit Application'
                                    )}
                                </Button>
                            </div>
                        )}

                        {/* STEP 3 — SUCCESS */}
                        {step === 3 && (
                            <div className="dialog-content-fade flex flex-col items-center gap-6 py-8">
                                <div className="p-4 rounded-full bg-green-500/20 border border-green-500/30">
                                    <CheckCircle2 size={48} className="text-green-400" />
                                </div>

                                <div className="text-center space-y-3">
                                    <h2 className="text-2xl font-black text-white">
                                        Application Sent
                                    </h2>
                                    <p className="text-gray-400 max-w-sm">
                                        We will review your application shortly and get back to you via
                                        email.
                                    </p>
                                </div>

                                <Button
                                    className="mt-4 bg-green-500 hover:bg-green-600 text-black font-bold"
                                    onClick={() => {
                                        resetForm()
                                        setOpen(false)
                                    }}
                                >
                                    Close
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}