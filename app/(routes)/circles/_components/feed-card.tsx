"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    MessageCircle,
    Share2,
    MapPin,
    EllipsisVertical,
    Loader2,
    Flag,
    X,
    Star,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FiMessageSquare } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { getLikesCount, getCommentsCount, getIsLiked } from "./circles-content";
import { timeAgo } from "@/lib/data";
import { RootUser, guestUser } from "@/lib/server/getUserCached";
import { HybridShareModal } from "./hybrid-share-modal";
import RatingPopover from "./ratings-popover";
import { EmojiPopover } from "./emoji-popover";
import { DynamicImage } from "./dynamic-image";
import { PollComponent } from "./poll-component";
import { contentPostButtons } from "./feed-card-wrapper";
import { toast } from "sonner";
import { useContentStats } from "@/hooks/use-content-stats";
import { ContentStats } from "./hybrd-content-stats";
import { FormattedContent } from "@/types/mbSchema";
import { CommentsDrawer } from "./comments-drawer";
import BuyModal from "./circles-post/modals/buy-modal";

interface FeedCardProps {
    item: FormattedContent;
    currentUserId: string | null;
    onLike: (id: string, currentlyLiked: boolean) => void;
    onComment: (id: string) => void;
    canEdit: boolean;
    isSignedIn?: boolean;
    comment?: string;
    openSignIn?: () => void;
    userDetails?: RootUser;

    contentCommission?: string | number | null;

    startBuyCheckout?: () => void;
    setBuyModal?: (v: boolean) => void;
    setResellModal?: (v: boolean) => void;
    setOpenUpsellModal?: (v: boolean) => void;
    setModerateModal?: (v: boolean) => void;

    openRatingDropdown?: boolean;
    setOpenRatingDropdown?: (v: boolean) => void;
    rating?: number;
    handleRatingClick?: (n: number) => void;
    ratingCount: number;
    ratingDisabled: boolean;

    emojiCount?: number;
    EmojiIcon?: any;
    openEmojiDropdown?: boolean;
    setOpenEmojiDropdown?: (v: boolean) => void;
    emojiIcons?: any[];
    onEmojiClick: (emoji: any) => Promise<void>

    commissionInNumbers?: string | number | null;
    trueCommissionPopover?: string | number;
    truePercentageCommission: number | null;

    setComment?: (s: string) => void;
    sendingComment?: boolean;
    handleSendComment?: () => void;
}

export type CommentShape = {
    id: string;
    body: string;
    createdAt: string;
    user: { username: string | null; profilePicture: string | null } | null;
};

function transformPollData(
    poll: {
        id: string;
        contentId: string;
        question: string;
        options: string[];
        votes?: { userId: string; optionIndex: number }[];
    },
    currentUserId?: string
) {
    // Add safety checks
    const votes = poll.votes || [];
    const options = poll.options || [];

    const userVote = currentUserId
        ? votes.find(vote => vote.userId === currentUserId)?.optionIndex ?? null
        : null;

    const voteCounts: { [key: number]: number } = {};
    votes.forEach(vote => {
        voteCounts[vote.optionIndex] = (voteCounts[vote.optionIndex] || 0) + 1;
    });

    return {
        id: poll.id,
        contentId: poll.contentId,
        question: poll.question,
        options: options,
        votes: voteCounts,
        userVote,
        totalVotes: votes.length,
    };
}

const emojiOptions = [
    { type: 'like', label: 'Like', icon: '❤️' },
    { type: 'love', label: 'Love', icon: '😍' },
    { type: 'laugh', label: 'Laugh', icon: '😂' },
    { type: 'wow', label: 'Wow', icon: '😮' },
    { type: 'sad', label: 'Sad', icon: '😢' },
    { type: 'angry', label: 'Angry', icon: '😠' },
];

const reconcileComments = (
    optimisticComments: CommentShape[] = [],
    serverComments: CommentShape[] = []
): CommentShape[] => {
    return serverComments.map(serverComment => {
        const optimisticMatch = optimisticComments.find(c => c.id === serverComment.id);
        if (optimisticMatch) {
            return {
                ...serverComment,
                // Preserve optimistic fields if they exist
                body: optimisticMatch.body || serverComment.body,
                createdAt: optimisticMatch.createdAt || serverComment.createdAt,
                user: optimisticMatch.user || serverComment.user,
            };
        }
        return serverComment;
    }).concat(
        optimisticComments.filter(c => !serverComments.some(s => s.id === c.id))
    );
};

export default function FeedCard({
    item,
    currentUserId,
    onLike,
    onComment,
    canEdit,

    comment,
    setComment,
    sendingComment,
    handleSendComment,

    isSignedIn = false,
    openSignIn,
    userDetails = guestUser,
    setModerateModal,
    setOpenUpsellModal,
    setResellModal,
    setBuyModal,

    truePercentageCommission,
    commissionInNumbers,
    trueCommissionPopover,

    rating = 0,
    ratingCount = 0,
    handleRatingClick,
    ratingDisabled = false,
    openRatingDropdown,
    setOpenRatingDropdown,

    openEmojiDropdown,
    setOpenEmojiDropdown,
    onEmojiClick,
    emojiCount = 0,
    EmojiIcon,

}: FeedCardProps) {
    // ── State ────────────────────────────────────────────────────────────────
    const [shareTooltip, setShareTooltip] = useState(false);
    const [openCommissionPopover, setOpenCommissionPopover] = useState(false);
    const [showCommentsModal, setShowCommentsModal] = useState(false);
    const [showAllComments, setShowAllComments] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [localComments, setLocalComments] = useState<CommentShape[]>(
        (item as any).comments ?? []
    );
    const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
    const [isOptimistic] = useState(item._optimistic === true);
    const modalRef = useRef<HTMLDivElement>(null);
    const [shareModalOpen, setShareModalOpen] = useState(false);

    const [showContentStats, setShowContentStats] = useState(false);

    // ── Derived values ─────────────────────────────────────────────────────
    const isCommercial = item.type.toLowerCase() === "commercial";
    const commentsCount = getCommentsCount(item);

    const authorName = item.user?.username ?? "Anonymous";
    const authorAvatar = item.user?.profilePicture ?? "/assets/user-avatar.png";
    const authorInitial = authorName[0]?.toUpperCase() ?? "?";

    const images = item.imageLinks ?? [];
    const hasImage = item.imageLinks?.[0] ?? null;
    const hasMultiple = (item.imageLinks?.length ?? 0) > 1;
    const videoUrl = item.videoLink ?? null;

    const hasPoll = item?.type?.toLowerCase() == 'poll';

    const timeAgoText = item.createdAt ? timeAgo(item.createdAt) : "N/A";

    // ── Handlers ───────

    const transformedPoll = (() => {
        if (!currentUserId || !item.poll || !Array.isArray(item.poll) || item.poll.length === 0) {
            return null;
        }

        return transformPollData(item.poll[0], currentUserId);
    })();

    const { stats, isLoading: statsLoading } = useContentStats(
        item.id,
        true
    );

    const totalViews = stats.views;
    const totalComments = item.commentsCount ?? 0;
    const totalBuys = item.buys?.length ?? 0;
    const totalUpsells = item.upsells?.length ?? 0
    const totalResells = item.resells?.length ?? 0

    const handleShowAllComments = async () => {
        try {
            setLoadingComments(true)
            const res = await fetch(`/api/comments?contentId=${item.id}`);
            const data = await res.json();
            setLocalComments(prev => reconcileComments(prev, data.comments ?? []));
        } catch (err) {
            console.error("Failed to fetch full comments:", err);
        } finally {
            setLoadingComments(false)
        }
    };

    // RATING
    const handleRatingChange = (newRating: number) => {
        if (ratingDisabled) return;
        handleRatingClick?.(newRating);
    };

    //EMOJI

    const handleEmojiChange = (emoji: any) => {
        setSelectedEmoji(emoji.type);
        onEmojiClick?.(emoji);
        setOpenEmojiDropdown?.(false);
    };

    // PURCHASE

    const startPurchase = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        if (setBuyModal) {
            setBuyModal(true);
        }
    };

    // UPSELL

    const onUpsell = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }
        if (setOpenUpsellModal) setOpenUpsellModal(true);
    };

    // RESELL

    const onResell = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }
        if (setResellModal) setResellModal(true);
    };

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && showCommentsModal) {
                setShowCommentsModal(false);
                setShowAllComments(false);
            }
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [showCommentsModal]);

    const stop = (e: React.SyntheticEvent) => e.stopPropagation();

    const displayedComments = showAllComments
        ? localComments
        : localComments.slice(0, 3);

    const handleOptimisticComment = async () => {
        if (!comment || comment.trim() === "") return;

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        if (!userDetails?.username) {
            toast.error("Please set a username to continue")
            return;
        }

        const tempId = crypto.randomUUID()

        // 1. Create a temporary comment
        const newComment: CommentShape = {
            id: tempId,
            body: comment,
            createdAt: new Date().toISOString(),
            user: {
                username: userDetails?.username,
                profilePicture: userDetails?.profilePicture ?? null,
            },
        };

        // 2. Optimistically update local state
        setLocalComments([newComment, ...localComments]);
        setComment?.(""); // clear input immediately

        // 3. Call the parent API function
        try {
            const res = await fetch("/api/comments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contentId: item.id,
                    userId: userDetails?.id,
                    body: comment,
                }),
            });
            const data = await res.json();

            // Replace temp with real
            setLocalComments(prev =>
                prev.map(c => (c.id === tempId ? data.comment : c))
            );

            item.commentsCount = (item.commentsCount ?? 0) + 1;

            toast.success("Comment succesful")
        } catch (error) {
            setLocalComments(prev => prev.filter(c => c.id !== tempId));
            console.error("Failed to post comment:", error);
        }
    };

    // ── Render ────────

    return (
        <>
            <Card
                className={cn(
                    "relative bg-white dark:bg-slate-950 py-0",
                    "border-b border-gray-200 dark:border-slate-800",
                    "transition-all duration-300 ease-out",
                    "hover:border-gray-300 dark:hover:border-slate-700",
                    "rounded-none",
                    isOptimistic && "opacity-60 pointer-events-none"
                )}
            >
                {/* ── SENDING STATE ── */}
                {isOptimistic && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Sending…
                    </div>
                )}

                <div className="relative">
                    {/* ── HEADER ── */}
                    <div className="px-4 sm:px-5 pt-4 pb-3">
                        <div className="flex items-start justify-between gap-3">
                            {/* Avatar & Metadata */}
                            <div className="flex gap-3 min-w-0 flex-1 items-start">
                                <Link
                                    href={`/circles/profile/${authorName}`}
                                    className="shrink-0"
                                >
                                    <Avatar className="w-10 h-10 ring-2 ring-emerald-400 dark:ring-emerald-500 transition-transform duration-200 hover:scale-105">
                                        <AvatarImage src={authorAvatar} alt={authorName} />
                                        <AvatarFallback className="bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 text-white font-semibold text-sm">
                                            {authorInitial}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>

                                {/* Username, Date & Location */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col sm:flex-row gap-x-2 sm:items-center">
                                        <Link
                                            href={`/circles/profile/${authorName}`}
                                            className="flex-1 sm:flex-none truncate"
                                            title={authorName}
                                        >
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                                                {authorName}
                                            </span>
                                        </Link>

                                        <div className="flex items-center gap-x-2 gap-y-0.5 shrink-0 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                            <span className="hidden sm:inline bg-gray-300 dark:bg-gray-700 h-1 w-1 rounded-full" />
                                            <span>{timeAgoText}</span>

                                            {/* Location */}
                                            {item.location && (
                                                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                                    <MapPin className="w-3 h-3 shrink-0" />
                                                    <span className="truncate max-w-xs">{item.location}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Badge & Actions */}
                            <div className="flex items-center gap-2 shrink-0">
                                <span
                                    className={cn(
                                        "px-2 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest",
                                        "transition-colors duration-200",
                                        isCommercial
                                            ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                                            : "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300"
                                    )}
                                >
                                    {isCommercial ? "Commercial" : "Community"}
                                </span>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            <EllipsisVertical className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800"
                                    >
                                        <DropdownMenuLabel className="font-semibold text-gray-900 dark:text-white">
                                            Actions
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator className="bg-gray-200 dark:bg-slate-800" />
                                        <DropdownMenuItem
                                            className="cursor-pointer text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                            onClick={() => setShareModalOpen(true)}
                                        >
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="cursor-pointer text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                            onSelect={() => setModerateModal?.(true)}
                                        >
                                            <Flag className="w-4 h-4 mr-2" />
                                            Report
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </div>

                    {/* ── CONTENT SECTION ── */}
                    <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-0">
                        {/* Main Content */}
                        <div className="px-4 sm:px-5 pt-2 pb-4">
                            {/* Title & Commission */}
                            {item.title && (
                                <div className="flex items-center justify-between gap-3 mb-3">
                                    <Link
                                        href={`/circles/contents/${item.id}`}
                                        title={item.title}
                                        className="flex-1 min-w-0"
                                    >
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white leading-snug hover:text-emerald-600 dark:hover:text-emerald-400 line-clamp-2 transition-colors cursor-pointer">
                                            {item.title}
                                        </h3>
                                    </Link>

                                    {isCommercial && item.commissionAmount && (
                                        <Popover
                                            open={openCommissionPopover}
                                            onOpenChange={setOpenCommissionPopover}
                                        >
                                            <PopoverTrigger asChild>
                                                <button
                                                    type="button"
                                                    onMouseEnter={() => setOpenCommissionPopover(true)}
                                                    onMouseLeave={() => setOpenCommissionPopover(false)}
                                                    onClick={() =>
                                                        setOpenCommissionPopover((v) => !v)
                                                    }
                                                    className={cn(
                                                        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full",
                                                        "bg-gradient-to-r from-emerald-500 to-teal-500",
                                                        "text-white text-xs sm:text-sm font-semibold",
                                                        "shadow-lg shadow-emerald-500/20",
                                                        "border border-emerald-400/30 dark:border-emerald-400/20",
                                                        "transition-all duration-200 ease-out",
                                                        "hover:shadow-xl hover:shadow-emerald-500/30 hover:scale-105",
                                                        "active:scale-95",
                                                        "shrink-0"
                                                    )}
                                                >
                                                    {trueCommissionPopover}
                                                </button>
                                            </PopoverTrigger>
                                            <PopoverContent
                                                side="bottom"
                                                align="center"
                                                className="w-56 rounded-xl p-0 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 shadow-xl"
                                            >
                                                <div className="p-4 flex flex-col gap-2 bg-white dark:bg-slate-900 rounded-xl">
                                                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                                                        Promoter earnings
                                                    </h3>
                                                    <div className="space-y-1">
                                                        <h3 className="text-emerald-600 dark:text-emerald-400 text-xl font-bold">
                                                            {item.commissionType?.toLowerCase() !== 'fixed' && '₦'}{(item.commissionType?.toLowerCase() == 'fixed' ? item.commissionAmount : truePercentageCommission)?.toLocaleString()}
                                                        </h3>
                                                        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                                            Earn this amount when you resell or upsell this content.
                                                        </p>
                                                    </div>
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                </div>
                            )}

                            {/* Media */}
                            <div className="py-3">
                                <div className="flex gap-3">
                                    {/* Video / Poll / Image */}
                                    <div className="flex-1 relative">
                                        {hasPoll && transformedPoll ? <div>
                                            <PollComponent
                                                pollId={transformedPoll.id}
                                                question={transformedPoll.question}
                                                options={transformedPoll.options}
                                                votes={transformedPoll.votes}
                                                userVote={transformedPoll.userVote}
                                            />
                                        </div> : videoUrl ? (
                                            <div className='space-y-1'>
                                                <div className="relative rounded-2xl overflow-hidden bg-black border border-gray-200 dark:border-gray-800">
                                                    <video
                                                        src={videoUrl}
                                                        controls
                                                        playsInline
                                                        preload="metadata"
                                                        className="w-full aspect-video object-cover"
                                                    />
                                                </div>
                                                {/* Rating & Emoji Overlay - Mobile  */}
                                                <div className="flex items-center gap-2 bg-gray-200 rounded-2xl p-2 w-fit">
                                                    <div className="flex items-center gap-2">
                                                        {/* Rating Popover */}
                                                        <RatingPopover
                                                            rating={rating}
                                                            disabled={ratingDisabled}
                                                            onChange={handleRatingChange}
                                                            trigger={
                                                                <button
                                                                    disabled={ratingDisabled}
                                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/40 hover:bg-amber-200 dark:hover:bg-amber-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-amber-700 dark:text-amber-400"
                                                                >
                                                                    <Star className="w-3.5 h-3.5 fill-current" />
                                                                    <span className="text-xs font-bold">{rating > 0 ? rating : '—'}</span>
                                                                </button>
                                                            }
                                                        />

                                                        {/* Emoji Popover */}
                                                        {<EmojiPopover
                                                            selectedEmoji={selectedEmoji}
                                                            emojiCount={emojiCount}
                                                            emojiOptions={emojiOptions}
                                                            onEmojiChange={handleEmojiChange}
                                                        />}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : hasImage ? (
                                            <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                                                {/* Rating & Emoji Overlay - Mobile & Desktop */}
                                                <div className={cn("absolute left-4 z-10 flex gap-2 backdrop-blur-sm p-2 rounded-xl", hasMultiple ? 'bottom-8' : 'bottom-3')}>
                                                    {/* Rating Popover */}
                                                    <RatingPopover
                                                        rating={rating}
                                                        disabled={ratingDisabled}
                                                        onChange={handleRatingChange}
                                                        trigger={
                                                            <button
                                                                disabled={ratingDisabled}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/40 hover:bg-amber-200 dark:hover:bg-amber-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-amber-700 dark:text-amber-400"
                                                            >
                                                                <Star className="w-3.5 h-3.5 fill-current" />
                                                                <span className="text-xs font-bold">{rating > 0 ? rating : '—'}</span>
                                                            </button>
                                                        }
                                                    />

                                                    {/* Emoji Popover */}
                                                    {<EmojiPopover
                                                        selectedEmoji={selectedEmoji}
                                                        emojiCount={emojiCount}
                                                        emojiOptions={emojiOptions}
                                                        onEmojiChange={handleEmojiChange}
                                                    />}
                                                </div>

                                                <div className="relative rounded-2xl overflow-hidden h-full w-full flex justify-center">
                                                    {hasMultiple ? (
                                                        <>
                                                            {/* Scrollable image strip */}
                                                            <div className="flex gap-3 overflow-x-auto snap-center snap-always scroll-smooth px-2 py-2 scrollbar-none scroll-smooth transition-all duration-500 ease-in-out">
                                                                {images.map((src, idx) => (
                                                                    <div
                                                                        key={idx}
                                                                        className="relative w-full  flex-shrink-0 snap-center"
                                                                    >
                                                                        <DynamicImage
                                                                            src={images[0] ?? '/og-image.png'}
                                                                            alt={item.title ?? "content image"}
                                                                            className="rounded-2xl object-cover object-center max-h-[400px] md:max-h-[350px]"
                                                                        />

                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {/* Subtle hint text */}
                                                            <div className="absolute top-2 right-2 bg-black/40 text-white text-xs px-2 py-1 rounded-full">
                                                                Swipe →
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <DynamicImage
                                                            src={images[0] ?? '/og-image.png'}
                                                            alt={item.title ?? "content image"}
                                                            className="rounded-2xl object-cover object-center max-h-[400px] md:max-h-[350px]"
                                                        />
                                                    )}
                                                </div>

                                            </div>
                                        ) : (
                                            /* Text-Only Design */
                                            <div className="relative rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-800/30 p-5 border border-gray-200 dark:border-gray-800 min-h-[160px] flex flex-col justify-between">

                                                <div className="space-y-2 pr-16">
                                                    {item.description && (
                                                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-4">
                                                            {item.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex gap-x-2 items-center">
                                                    <RatingPopover
                                                        rating={rating}
                                                        disabled={ratingDisabled}
                                                        onChange={handleRatingChange}
                                                        trigger={
                                                            <button
                                                                disabled={ratingDisabled}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/40 hover:bg-amber-200 dark:hover:bg-amber-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-amber-700 dark:text-amber-400"
                                                            >
                                                                <Star className="w-3.5 h-3.5 fill-current" />
                                                                <span className="text-xs font-bold">{rating > 0 ? rating : '—'}</span>
                                                            </button>
                                                        }
                                                    />

                                                    {<EmojiPopover
                                                        selectedEmoji={selectedEmoji}
                                                        emojiCount={emojiCount}
                                                        emojiOptions={emojiOptions}
                                                        onEmojiChange={handleEmojiChange}
                                                    />}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Description (only for posts WITH images) */}
                            {hasImage && item.description && (
                                <div className={cn("px-1", videoUrl ? 'pb-3 pt-1.5' : 'py-3')}>
                                    <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-normal line-clamp-2">
                                        {item.description}
                                    </p>
                                </div>
                            )}

                            {/* CTA Buttons */}
                            {isCommercial && contentPostButtons?.length > 0 && (
                                <div className="xs:px-1 pb-3">
                                    <div className="flex gap-2">
                                        {contentPostButtons.map((button: any) => {
                                            const Icon = button.icon;
                                            const handleClick = (e: React.MouseEvent) => {
                                                e.stopPropagation();
                                                if (!isSignedIn) {
                                                    toast.error("Please log in to continue");
                                                    return;
                                                }
                                                if (button.label === 'Buy') startPurchase(e);
                                                else if (button.label === 'Upsell') onUpsell(e);
                                                else if (button.label === 'Resell') onResell(e);
                                            };
                                            return (
                                                <button
                                                    key={button.label}
                                                    onClick={handleClick}
                                                    disabled={isOptimistic}
                                                    title={button.label}
                                                    className={cn("flex flex-1 items-center justify-center gap-2 px-4 py-3 rounded-full text-white text-sm font-semibold transition-all cursor-pointer", button.label === 'Buy'
                                                        ? 'bg-emerald-600 hover:bg-emerald-500'
                                                        : button.label === 'Upsell'
                                                            ? 'bg-teal-600 hover:bg-teal-500'
                                                            : 'bg-lime-600 hover:bg-lime-500')}
                                                >
                                                    {Icon && <Icon size={16} />}
                                                    <span className='hidden 375:inline-flex lg:hidden xl:inline-flex'>{button.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* QUICK STATS */}
                            <div className="flex items-center justify-between border-t px-2 md:px-1 pt-4">
                                <CommentsDrawer
                                    item={item}
                                    totalViews={totalViews}
                                    totalComments={totalComments}
                                    totalBuys={totalBuys}
                                    totalResells={totalResells}
                                    totalUpsells={totalUpsells}
                                    isCommercial={isCommercial}
                                    statsLoading={statsLoading}
                                    localComments={localComments}
                                    displayedComments={displayedComments}
                                    showAllComments={showAllComments}
                                    loadingComments={loadingComments}
                                    setLoadingComments={setLoadingComments}
                                    comment={comment ?? ''}
                                    sendingComment={sendingComment ?? false}
                                    onSetComment={(val) => setComment?.(val)}
                                    onSendComment={handleOptimisticComment}
                                    onShowAllComments={() => {
                                        handleShowAllComments();
                                        setShowAllComments(true);
                                    }}
                                    onSetShowAllComments={setShowAllComments}
                                    timeAgo={timeAgo}
                                />

                                <button
                                    onClick={(e) => {
                                        stop(e);
                                        setShowContentStats(v => !v);
                                    }}
                                    className="text-sm text-green-600 dark:text-green-400 hover:underline font-medium cursor-pointer md:hidden"
                                >
                                    {showContentStats ? "Show Less" : "See More"}
                                </button>

                                <Link
                                    href={`/circles/contents/${item?.id}`}
                                    className="hidden md:inline-block hover:underline text-sm text-green-600 dark:text-green-400 font-medium cursor-pointer"
                                >
                                    View
                                </Link>
                            </div>

                            {<ContentStats
                                content={item}
                                showContentStats={showContentStats}
                            />}
                        </div>

                        {/* ── DESKTOP COMMENTS SIDEBAR ── */}
                        <div className="hidden lg:flex lg:flex-col lg:border-l border-gray-200 dark:border-slate-800 px-4 py-4 max-h-[500px] bg-gray-50/40 dark:bg-slate-900/40">
                            {/* Header */}
                            <div className="pb-3 border-b border-gray-200 dark:border-slate-800 mb-3">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest flex items-center gap-2">
                                        <MessageCircle className="w-4 h-4" />
                                        Comments
                                    </h5>
                                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-full">
                                        {commentsCount}
                                    </span>
                                </div>
                            </div>

                            {/* Comments List */}
                            {!localComments ? (
                                <div className="flex-1 flex items-center justify-center w-full">
                                    <Loader2 className="animate-spin w-5 h-5 text-gray-400" />
                                </div>
                            ) : (
                                <div className="flex-1 overflow-y-auto space-y-3">
                                    {localComments.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-8 text-center">
                                            <MessageCircle className="w-8 h-8 text-gray-300 dark:text-slate-700 mb-2 opacity-30" />
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                                No comments yet
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {displayedComments.map((c, idx) => (
                                                <div key={c.id ?? idx} className="flex gap-2 py-2 text-xs">
                                                    <Image
                                                        src={
                                                            c.user?.profilePicture ?? "/assets/user-avatar.png"
                                                        }
                                                        alt={c.user?.username ?? "User"}
                                                        width={28}
                                                        height={28}
                                                        className="rounded-full object-cover shrink-0 w-7 h-7"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-1.5 mb-0.5">
                                                            <span className="font-semibold text-gray-900 dark:text-white text-xs truncate">
                                                                {c.user?.username ?? "Guest"}
                                                            </span>
                                                            <span className="text-gray-400 dark:text-gray-500 text-xs shrink-0">
                                                                {timeAgo(c.createdAt)}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed break-words">
                                                            {c.body}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}

                                            {commentsCount > 3 && !showAllComments && (
                                                <button
                                                    onClick={() => setShowAllComments(true)}
                                                    className="w-full py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                                                >
                                                    See all {commentsCount} comments
                                                </button>
                                            )}

                                            {showAllComments && commentsCount > 3 && (
                                                <button
                                                    onClick={() => setShowAllComments(false)}
                                                    className="w-full py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors cursor-pointer"
                                                >
                                                    Show less
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Card >

            <HybridShareModal
                isOpen={shareModalOpen}
                onClose={() => setShareModalOpen(false)}
                shareUrl={`https://marketblack.ng/contents/${item.slug ?? item.id}`}
                shareTitle={`Check out this wonderful content called ${item.title} on MarketBlack!`}
            />
        </>
    );
}