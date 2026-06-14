/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    Dialog,
    DialogContent,
    DialogOverlay,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowBigLeftDash, ArrowLeft, BarChart3, Clock, ImageIcon, Link2, Loader2, MapPin, ShoppingBag, Sparkles, X } from "lucide-react";
import { FaNairaSign } from "react-icons/fa6";
import { useState, useCallback, useMemo, memo } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { EditorBottomNav } from "./editor-bottom-nav";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/lib/uploadSupabase";
import imageCompression from "browser-image-compression";
import { RawContent } from "@/types/mbSchema";
import { mutate } from "swr";
import { RootUser } from "@/lib/server/getUserCached";
import { format } from "date-fns/format";
import { useSupabaseClient } from "@/lib/supabaseClient";
import { useFeed } from "@/contexts/feed-context";

interface EditorModalProps {
    isEditorOpen: boolean;
    onClose: () => void;
    contentType: string | null;
    onBack: () => void;
    userDetails: RootUser;
    closeWholeModal: (() => any) | null;
}

export const EditorModal = memo(function EditorModal({
    isEditorOpen,
    onClose,
    contentType,
    onBack,
    userDetails,
    closeWholeModal,
}: EditorModalProps) {
    const router = useRouter();

    //  Get feed functions with null checks
    const feedContext = useFeed();
    const pushNewContent = feedContext?.pushNewContent;
    const rollbackOptimistic = feedContext?.rollbackOptimistic;
    const replaceOptimisticIdAndMarkSent = feedContext?.replaceOptimisticIdAndMarkSent;
    const supabase = useSupabaseClient()

    const [isPublishing, setIsPublishing] = useState(false);
    const [loadingLocation, setLoadingLocation] = useState(false);

    // Content state
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [palette, setPalette] = useState("");

    // Commercial content state
    const [commissionType, setCommissionType] = useState<"Fixed" | "Percentage" | "">("");
    const [commissionAmount, setCommissionAmount] = useState<number | "">("");
    const [price, setPrice] = useState<number | "">("");
    const [salePrice, setSalePrice] = useState<number | "">("");
    const [selectedProduct, setSelectedProduct] = useState<{
        id: string;
        name: string;
        images?: string[];
    } | null>(null);

    // Media state
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [links, setLinks] = useState<string[]>([""]);

    // Poll state
    const [contentPoll, setContentPoll] = useState(false);
    const [pollQuestion, setPollQuestion] = useState("");
    const [choices, setChoices] = useState<string[]>(["", ""]);

    // Scheduler state
    const [schedulerBeginTime, setSchedulerBeginTime] = useState<Date | null>(null);
    const [scheduledResourcePack, setScheduledResourcePack] = useState<{
        resourceId: string;
        schedule: { date: Date; time: string };
    } | null>(null);

    // Resource pack state
    const [remainingById, setRemainingById] = useState<Record<string, number>>({});
    const [activeTargeted, setActiveTargeted] = useState<string | null>(null);
    const [activeVisibility, setActiveVisibility] = useState<string | null>(null);

    // Modal visibility state
    const [showMore, setShowMore] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [palletModalOpen, setPalletModalOpen] = useState(false);
    const [isPollModalOpen, setPollModalOpen] = useState(false);
    const [isLocationModalOpen, setLocationModalOpen] = useState(false);
    const [isCommissionModalOpen, setCommissionModalOpen] = useState(false);
    const [isPriceModalOpen, setPriceModalOpen] = useState(false);
    const [isResourcePackModalOpen, setResourcePackModalOpen] = useState(false);
    const [isSchedulePackModalOpen, setSchedulePackModalOpen] = useState(false);
    const [isLinksModalOpen, setLinksModalOpen] = useState(false);

    //  Memoize click handlers
    const clickHandlers = useMemo(() => ({
        "Add Product": () => setIsProductModalOpen(true),
        "Add Media": () => setIsImageModalOpen(true),
        Palette: () => setPalletModalOpen(true),
        Poll: () => setPollModalOpen(true),
        Location: () => setLocationModalOpen(true),
        Commission: () => setCommissionModalOpen(true),
        Pricing: () => setPriceModalOpen(true),
        "Resource Pack": () => setResourcePackModalOpen(true),
        Scheduler: () => setSchedulePackModalOpen(true),
        Links: () => setLinksModalOpen(true),
    }), []);

    const customSlug = useCallback((str: string, username?: string): string => {

        const titleSlug = str && typeof str === "string" && str.trim()
            ? str
                .trim()
                .toLowerCase()
                .normalize("NFD")                 // Handle accents (café → cafe)
                .replace(/[\u0300-\u036f]/g, "")  // Remove diacritics
                .replace(/[^\w\s-]/g, "")         // Remove special chars
                .replace(/[\s_]+/g, "-")          // Spaces to dashes
                .replace(/-+/g, "-")              // Collapse multiple dashes
                .replace(/^-+|-+$/g, "")          // Trim dashes
                .substring(0, 80)                 // Limit length
            : "untitled";

        //  Add username prefix for uniqueness and branding
        if (username) {
            const cleanUsername = username
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "")  // Remove special chars from username
                .substring(0, 20);          // Limit username length

            return `${cleanUsername}-${titleSlug}`;
        }

        //  Fallback:  Add random suffix if no username
        if (titleSlug === "untitled") {
            const randomId = Math.random().toString(36).substring(2, 8);
            return `untitled-${randomId}`;
        }

        return titleSlug;
    }, []);

    //  Memoize reset function
    const resetCreateState = useCallback(() => {
        setTitle("");
        setDescription("");
        setPalette("");
        setLocation("");
        setCommissionType("");
        setCommissionAmount("");
        setPrice("");
        setSalePrice("");
        setImageFiles([]);
        setVideoFile(null);
        setImagePreviews([]);
        setChoices(["", ""]);
        setSelectedProduct(null);
        setSchedulerBeginTime(null);
        setLinks([""]);
        setContentPoll(false);
        setScheduledResourcePack(null);
        setPollQuestion("");
    }, []);

    //  Memoize choice handlers
    const handleChoiceChange = useCallback((index: number, value: string) => {
        setChoices((prev) => {
            const updated = [...prev];
            updated[index] = value;
            return updated;
        });
    }, []);

    const removeChoiceField = useCallback((index: number) => {
        setChoices((prev) => prev.filter((_, i) => i !== index));
    }, []);

    const addChoiceField = useCallback(() => {
        if (choices.length >= 4) return;
        setChoices((prev) => [...prev, ""]);
    }, [choices.length]);

    //  Memoize link handlers
    const handleLinkChange = useCallback((index: number, value: string) => {
        setLinks((prev) => prev.map((link, i) => (i === index ? value : link)));
    }, []);

    const addLinksField = useCallback(() => {
        setLinks((prev) => [...prev, ""]);
    }, []);

    const removeLinksField = useCallback((index: number) => {
        setLinks((prev) => prev.filter((_, i) => i !== index));
    }, []);

    //  Memoize location detector
    const detectLocation = useCallback(async () => {
        setLoadingLocation(true);

        try {
            const res = await fetch(`https://ipapi.co/json`);
            const data = await res.json();
            const loc = `${data.city}, ${data.country_name}`;
            setLocation(loc);
            toast.success("Location confirmed");
        } catch (e) {
            toast.error("Failed to detect location");
        } finally {
            setLoadingLocation(false);
        }
    }, []);

    //  Memoize scheduled resource pack handler
    const handleSetScheduledResourcePack = useCallback(
        (resourceId: string, schedule: { date: Date; time: string }) => {
            setScheduledResourcePack({ resourceId, schedule });
            toast.success("Resource pack scheduled!");
            setResourcePackModalOpen(false);
        },
        []
    );

    // publish function
    const handlePublish = useCallback(async () => {
        let validChoices: string[] = [];

        // POLL VALIDATIONS
        if (contentPoll) {
            validChoices = choices.filter((c) => c.trim() !== "");

            if (validChoices.length <= 1) {
                toast.error("Please enter at least 2 options for your poll");
                return;
            }

            if (!pollQuestion.trim()) {
                toast.error("Please enter a poll question");
                return;
            }
        }

        // Basic validations
        if (!title?.trim()) return toast.error("Please enter a title");
        if (!description?.trim()) return toast.error("Please enter a description");
        if (!imageFiles.length)
            return toast.error("Please upload at least one image");

        // Commercial content validations
        if (contentType === "Commercial") {
            if (!price || Number(price) <= 0)
                return toast.error("Please enter a valid price");

            if (!location?.trim())
                return toast.error("Location is required for commercial content");

            if (!selectedProduct?.id)
                return toast.error("Please add a product to create commercial content");

            if (commissionType === "Fixed") {
                if (
                    commissionAmount === "" ||
                    Number(commissionAmount) < 0 ||
                    Number(commissionAmount) > Number(price)
                ) {
                    return toast.error(
                        "Fixed commission must be between 0 and the price"
                    );
                }
            }

            if (commissionType === "Percentage") {
                if (
                    commissionAmount === "" ||
                    Number(commissionAmount) < 0 ||
                    Number(commissionAmount) > 75
                ) {
                    return toast.error("Percentage commission must be between 0 and 75");
                }
            }

            if (salePrice !== "" && Number(salePrice) >= Number(price)) {
                return toast.error("Sale price must be less than the main price");
            }
        }

        setIsPublishing(true);

        // Create temporary ID for optimistic update
        const tempId = `temp-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`;

        try {
            if (!userDetails) return toast.error("Unauthorized access");

            // Create preview images for optimistic UI
            const previewImageLinks = await Promise.all(
                imageFiles.map(
                    (file) =>
                        new Promise<string>((resolve) => {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result as string);
                            reader.readAsDataURL(file);
                        })
                )
            );

            // Create optimistic content object
            const slug = customSlug(
                title,
                userDetails.username || undefined
            );

            const now = new Date().toISOString();

            const optimisticContent: RawContent = {
                id: String(tempId || "temp"),
                clerkId: String(userDetails.clerkId || ""),
                userId: String(userDetails.id || ""),
                user: {
                    id: String(userDetails.id || ""),
                    clerkId: String(userDetails.clerkId || ""),
                    email: String(userDetails.email || ""),
                    username:
                        typeof userDetails.username === "string" &&
                            userDetails.username.trim()
                            ? userDetails.username
                            : "Guest",
                    profilePicture: String(userDetails.profilePicture || ""),
                    createdAt: now,
                    updatedAt: now,
                },
                palette: typeof palette === "string" ? palette : null,
                type:
                    typeof contentType === "string" && contentType.trim()
                        ? contentType
                        : "Non-Commercial",
                title:
                    typeof title === "string" && title.trim() ? title.trim() : "Untitled",
                slug,
                description: typeof description === "string" ? description.trim() : "",
                imageLinks: Array.isArray(previewImageLinks) ? previewImageLinks : [],
                videoLink: null,
                location: typeof location === "string" ? location.trim() : null,
                price: typeof price === "number" && !isNaN(price) ? price : 0,
                salePrice:
                    typeof salePrice === "number" && !isNaN(salePrice) ? salePrice : null,
                commissionType:
                    typeof commissionType === "string" ? commissionType : null,
                commissionAmount:
                    typeof commissionAmount === "number" && !isNaN(commissionAmount)
                        ? commissionAmount
                        : null,
                links: Array.isArray(links)
                    ? links.filter((l) => typeof l === "string" && l.trim() !== "")
                    : [],
                channels: [],
                published: !schedulerBeginTime,
                beginTime: schedulerBeginTime ? schedulerBeginTime.toISOString() : null,
                productId:
                    selectedProduct?.id || null,
                product: null,
                interactions: [],
                likes: [],
                comments: [],
                _count: { comments: 0 },
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            //  Push optimistic update with null check
            if (pushNewContent && !schedulerBeginTime) {
                pushNewContent(optimisticContent);
            }

            // Close modal after delay for optimistic render
            await new Promise((resolve) => setTimeout(resolve, 500));
            closeWholeModal ? closeWholeModal() : router.push("/circles");

            // Compress images in parallel
            const compressedImages = await Promise.all(
                imageFiles.map((file) =>
                    imageCompression(file, {
                        maxSizeMB: 1,
                        maxWidthOrHeight: 1920,
                        useWebWorker: true,
                    })
                )
            );

            // Upload images & video in parallel
            const uploadPromises = [
                Promise.all(compressedImages.map((img) => uploadFile(img, supabase))),
                videoFile ? uploadFile(videoFile, supabase) : Promise.resolve(null),
            ];

            const [imageLinks, videoLink] = await Promise.all(uploadPromises);

            // Construct payload
            const payload = {
                title: title.trim(),
                type: contentType,
                slug,
                description: description.trim(),
                palette: palette || null,
                imageLinks,
                videoLink: videoLink || null,
                location: location?.trim() || null,
                productId: selectedProduct?.id || null,
                userId: userDetails.id,

                // Scheduling logic
                published: !schedulerBeginTime, // Only publish if NO scheduler
                beginTime: schedulerBeginTime
                    ? new Date(schedulerBeginTime).toISOString()
                    : null,

                // Pricing
                price: price !== "" ? Number(price) : null,
                salePrice: salePrice !== "" ? Number(salePrice) : null,
                commissionType: commissionType || null,
                commissionAmount:
                    commissionAmount !== "" ? Number(commissionAmount) : null,

                // Links
                links: links.filter((l) => l.trim() !== ""),

                // Poll data
                poll: contentPoll ? {
                    question: pollQuestion.trim(),
                    options: validChoices,
                } : null,

                // Resource Pack (if exists - separate from content scheduling)
                resourcePack: scheduledResourcePack ? {
                    resourceId: scheduledResourcePack.resourceId,
                    boostStartTime: new Date(scheduledResourcePack.schedule.date).toISOString(), // When boost activates
                    boostDuration: scheduledResourcePack.schedule.time, // How long it lasts
                } : null,

                tempId,
            };

            const contentRes = await fetch(
                `/api/content/create?clerkId=${userDetails.clerkId}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            // Get real content from response
            const realContent = await contentRes.json();
            const { content, tempId: returnedTempId, scheduled, hasResourcePack, hasPoll } = realContent;

            //  Replace optimistic with real (with null check)
            if (replaceOptimisticIdAndMarkSent) {
                replaceOptimisticIdAndMarkSent(returnedTempId, content.id, content);
            }

            // Revalidate SWR cache
            await mutate(
                (key) =>
                    typeof key === "string" && key.includes("/api/circles/merged-feed"),
                undefined,
                { revalidate: true }
            );

            // Success toasts
            // 1. Content status (scheduled or published)
            if (schedulerBeginTime) {
                toast.success(
                    `Content scheduled for ${format(schedulerBeginTime, "PPP 'at' p")}`,
                    { duration: 4000 }
                );
            } else {
                toast.success("Content published successfully!");
            }

            // 2. Poll notification
            if (contentPoll) {
                toast.success("Poll created and ready!", { duration: 3000 });
            }

            // 3. Resource pack notification
            if (scheduledResourcePack) {
                const boostDate = new Date(scheduledResourcePack.schedule.date);
                const boostTimeFormatted = format(boostDate, "PPP 'at' p");

                if (schedulerBeginTime) {
                    // Scheduled content + resource pack
                    toast.success(
                        `Boost will activate at ${boostTimeFormatted}`,
                        { duration: 4000 }
                    );
                } else {
                    // Published immediately + resource pack
                    toast.success(
                        `Boost scheduled for ${boostTimeFormatted}`,
                        { duration: 4000 }
                    );
                }
            }


            resetCreateState();
        } catch (err) {
            console.error("Publish error:", err);

            //  Rollback with null check
            if (rollbackOptimistic) {
                rollbackOptimistic(tempId);
            }

            toast.error("Failed to publish content");
        } finally {
            setIsPublishing(false);
        }
    }, [
        contentPoll,
        choices,
        pollQuestion,
        title,
        description,
        imageFiles,
        contentType,
        price,
        location,
        selectedProduct,
        commissionType,
        commissionAmount,
        salePrice,
        userDetails,
        customSlug,
        palette,
        links,
        schedulerBeginTime,
        scheduledResourcePack,
        pushNewContent,
        closeWholeModal,
        router,
        videoFile,
        rollbackOptimistic,
        replaceOptimisticIdAndMarkSent,
        resetCreateState,
    ]);

    //  Memoize background color class
    const backgroundClass = useMemo(() => {
        switch (palette) {
            case "stroke-red-500":
                return "bg-red-50 dark:bg-red-900/10";
            case "stroke-yellow-500":
                return "bg-yellow-50 dark:bg-yellow-900/10";
            case "stroke-green-500":
                return "bg-green-50 dark:bg-green-900/10";
            case "stroke-blue-500":
                return "bg-blue-50 dark:bg-blue-900/10";
            default:
                return "bg-gray-50 dark:bg-gray-900/10";
        }
    }, [palette]);

    // ✅ Helper for focus ring color
    const getFocusRingClass = useCallback((paletteValue: string | null) => {
        switch (paletteValue) {
            case 'stroke-red-500':
                return 'focus:ring-red-500/70';
            case 'stroke-yellow-500':
                return 'focus: ring-yellow-500/70';
            case 'stroke-green-500':
                return 'focus:ring-green-500/70';
            case 'stroke-blue-500':
                return 'focus:ring-blue-500/70';
            default:
                return 'focus:ring-blue-300/70';
        }
    }, []);

    return (
        <Dialog
            open={isEditorOpen}
            onOpenChange={(open) => {
                if (!open) onBack();
            }}
        >
            <DialogOverlay className="bg-black/70 fixed inset-0 z-100" />
            <DialogContent className="h-dvh w-full max-w-none rounded-none bg-white p-0! sm:max-w-175 sm:mx-auto sm:max-h-[90vh] overflow-hidden gap-y-6 flex flex-col gap-1 pt-3!">
                <DialogTitle className="sr-only">Create Content Editor</DialogTitle>

                {/* TOP BAR */}
                <div className="flex justify-between px-2 pr-2.5 items-center shrink-0">
                    <button
                        className="bg-black/70 rounded-lg text-white p-1.5 cursor-pointer hover:bg-black/60 transition-colors group"
                        onClick={onBack}
                        disabled={isPublishing}
                    >
                        <ArrowBigLeftDash size={22} className="transition-transform duration-200 group-hover:-translate-x-[0.1rem] group-hover:scale-[0.98]" />
                    </button>

                    <div className="space-x-2 flex items-center">
                        {isPublishing ? (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>{schedulerBeginTime ? 'Scheduling...' : 'Publishing...'}</span>
                            </div>
                        ) : (
                            <Button
                                size="sm"
                                variant="buyAction"
                                className="rounded-xl h-9 bg-darkGreen"
                                onClick={handlePublish}
                                disabled={isPublishing}
                            >
                                {schedulerBeginTime ? 'Schedule' : 'Publish'}
                            </Button>
                        )}
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="flex-1 flex flex-col gap-3 px-2.5 pt-5 pb-1.5 overflow-hidden min-h-0 rounded">
                    {/* ✅ Title Input */}
                    <div className="shrink-0">
                        <Input
                            placeholder="Content title..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            disabled={isPublishing}
                            className="text-gray-800 font-instrument font-semibold py-5 focus-visible:border-blue-500 focus-visible:ring-blue-300/70"
                        />
                    </div>

                    {/* ✅ ADDED CONTENT PREVIEW */}
                    {(selectedProduct || imagePreviews.length > 0 || videoFile || (contentType === "Commercial" && price && Number(price) > 0) || contentPoll || schedulerBeginTime || scheduledResourcePack || location || links.some(l => l.trim())) && (
                        <div className="shrink-0 max-h-32 overflow-y-auto scrollbar-thin">
                            <div className="p-3 rounded-lg bg-linear-to-br from-gray-50 to-gray-100 dark:from-neutral-900/50 dark:to-neutral-800/50 border border-gray-200 dark:border-neutral-700 space-y-2">

                                {/* Product */}
                                {selectedProduct && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-green-500/10 flex items-center justify-center shrink-0">
                                            <ShoppingBag className="h-3 w-3 text-green-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium flex-1 truncate" title={selectedProduct.name}>
                                            {selectedProduct.name}
                                        </span>
                                        <button
                                            onClick={() => setSelectedProduct(null)}
                                            className="text-red-500 hover:text-red-600 shrink-0"
                                        >
                                            <X className="h-3. 5 w-3.5" />
                                        </button>
                                    </div>
                                )}

                                {/* Pricing */}
                                {contentType === "Commercial" && price && Number(price) > 0 && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-green-500/10 flex items-center justify-center shrink-0">
                                            <FaNairaSign className="h-3 w-3 text-green-600" />
                                        </div>
                                        <div className="flex-1 flex items-center gap-1.5 flex-wrap">
                                            <span className={cn(
                                                "text-gray-700 dark:text-gray-300 font-semibold",
                                                (salePrice && Number(salePrice) > 0) && "line-through text-gray-400"
                                            )}>
                                                ₦{Number(price).toLocaleString()}
                                            </span>
                                            {salePrice && Number(salePrice) > 0 && (
                                                <>
                                                    <span className="text-gray-800 dark:text-gray-200 font-semibold">
                                                        ₦{Number(salePrice).toLocaleString()}
                                                    </span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-semibold">
                                                        {Math.round(((Number(price) - Number(salePrice)) / Number(price)) * 100)}% OFF
                                                    </span>
                                                </>
                                            )}
                                            {commissionType && commissionAmount && (
                                                <span className="text-blue-600 dark:text-blue-400 text-[10px]">
                                                    +{commissionType === "Fixed"
                                                        ? `₦${Number(commissionAmount).toLocaleString()}`
                                                        : `${commissionAmount}%`}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Media */}
                                {imagePreviews.length > 0 && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-blue-500/10 flex items-center justify-center shrink-0">
                                            <ImageIcon className="h-3 w-3 text-blue-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                            {imagePreviews.length} Image{imagePreviews.length > 1 ? 's' : ''}
                                            {videoFile && " + 1 Video"}
                                        </span>
                                    </div>
                                )}

                                {/* Poll */}
                                {contentPoll && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-purple-500/10 flex items-center justify-center shrink-0">
                                            <BarChart3 className="h-3 w-3 text-purple-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium flex-1 truncate" title={pollQuestion}>
                                            Poll:  {pollQuestion || "Untitled poll"}
                                        </span>
                                    </div>
                                )}

                                {/* Scheduler */}
                                {schedulerBeginTime && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-blue-500/10 flex items-center justify-center shrink-0">
                                            <Clock className="h-3 w-3 text-blue-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                            {format(schedulerBeginTime, "MMM d, h:mm a")}
                                        </span>
                                    </div>
                                )}

                                {/* Resource Pack */}
                                {scheduledResourcePack && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-purple-500/10 flex items-center justify-center shrink-0">
                                            <Sparkles className="h-3 w-3 text-purple-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                            Boost active
                                        </span>
                                    </div>
                                )}

                                {/* Location */}
                                {location && location.trim() && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-orange-500/10 flex items-center justify-center shrink-0">
                                            <MapPin className="h-3 w-3 text-orange-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium flex-1 truncate" title={location}>
                                            {location}
                                        </span>
                                    </div>
                                )}

                                {/* Links */}
                                {links.some(l => l.trim()) && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <div className="h-5 w-5 rounded bg-blue-500/10 flex items-center justify-center shrink-0">
                                            <Link2 className="h-3 w-3 text-blue-600" />
                                        </div>
                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                            {links.filter(l => l.trim()).length} Link{links.filter(l => l.trim()).length > 1 ? 's' : ''}
                                        </span>
                                    </div>
                                )}

                            </div>
                        </div>
                    )}

                    {/* ✅ Description Textarea */}
                    <div className="flex-1 min-h-0">
                        <textarea
                            placeholder="Content Description..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isPublishing}
                            className={cn(
                                "h-full w-full rounded-md editor-scrollbar resize-none",
                                "overflow-y-auto scrollbar-thin scrollbar-pointer",
                                "whitespace-pre-wrap [word-break:break-word]",
                                "font-instrument text-base",
                                "pl-4.5 pr-3.5 py-4",
                                getFocusRingClass(palette),
                                "all duration-200",
                                "focus:outline-none focus-visible:ring-[3px]",
                                "placeholder:text-gray-400 placeholder:font-instrument",
                                "transition-colors",
                                backgroundClass
                            )}
                            style={{
                                // ✅ Dynamic ring color via CSS variable
                                ['--tw-ring-color' as any]: palette
                                    ? `rgb(${palette})`
                                    : 'rgba(147, 197, 253, 0.8)', // blue-300/70
                            }}
                        />
                    </div>
                </div>

                {/* BOTTOM NAVIGATION */}
                <div className="px-2 sm:px-1 relative shrink-0">
                    <EditorBottomNav
                        showMore={showMore}
                        setShowMore={setShowMore}
                        contentType={contentType}
                        contentPoll={contentPoll}
                        isPublishing={isPublishing}
                        clickHandlers={clickHandlers}
                        imageFiles={imageFiles}
                        setImageFiles={setImageFiles}
                        imagePreviews={imagePreviews}
                        setImagePreviews={setImagePreviews}
                        isImageModalOpen={isImageModalOpen}
                        setIsImageModalOpen={setIsImageModalOpen}
                        videoFile={videoFile}
                        setVideoFile={setVideoFile}
                        isProductModalOpen={isProductModalOpen}
                        setIsProductModalOpen={setIsProductModalOpen}
                        selectedProduct={selectedProduct}
                        setSelectedProduct={setSelectedProduct}
                        palletModalOpen={palletModalOpen}
                        setPalletModalOpen={setPalletModalOpen}
                        selectedPalette={palette}
                        setSelectedPalette={setPalette}
                        pollModalOpen={isPollModalOpen}
                        setPollModalOpen={setPollModalOpen}
                        setContentPoll={setContentPoll}
                        locationModalOpen={isLocationModalOpen}
                        setLocationModalOpen={setLocationModalOpen}
                        location={location}
                        setLocation={setLocation}
                        detectLocation={detectLocation}
                        loadingLocation={loadingLocation}
                        resourcePackModalOpen={isResourcePackModalOpen}
                        setResourcePackModalOpen={setResourcePackModalOpen}
                        userDetails={userDetails}
                        remainingById={remainingById}
                        setRemainingById={setRemainingById}
                        activeTargeted={activeTargeted}
                        setActiveTargeted={setActiveTargeted}
                        activeVisibility={activeVisibility}
                        setActiveVisibility={setActiveVisibility}
                        schedulePackModalOpen={isSchedulePackModalOpen}
                        setSchedulePackModalOpen={setSchedulePackModalOpen}
                        schedulerBeginTime={schedulerBeginTime}
                        setSchedulerBeginTime={setSchedulerBeginTime}
                        linksModalOpen={isLinksModalOpen}
                        setLinksModalOpen={setLinksModalOpen}
                        links={links}
                        handleLinkChange={handleLinkChange}
                        addLinksField={addLinksField}
                        removeLinksField={removeLinksField}
                        commissionType={commissionType}
                        setCommissionType={setCommissionType}
                        commissionAmount={commissionAmount}
                        setCommissionAmount={setCommissionAmount}
                        price={price}
                        setPrice={setPrice}
                        salePrice={salePrice}
                        setSalePrice={setSalePrice}
                        isPriceModalOpen={isPriceModalOpen}
                        setPriceModalOpen={setPriceModalOpen}
                        choices={choices}
                        setChoices={setChoices}
                        handleChoiceChange={handleChoiceChange}
                        removeChoiceField={removeChoiceField}
                        addChoiceField={addChoiceField}
                        setScheduledResourcePack={handleSetScheduledResourcePack}
                        pollQuestion={pollQuestion}
                        setPollQuestion={setPollQuestion}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
});