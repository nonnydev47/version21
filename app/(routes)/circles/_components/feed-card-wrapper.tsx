/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useForm } from "react-hook-form";
import { Heart, ShoppingCart } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { z } from "zod";
import { FaMoneyBillTrendUp } from "react-icons/fa6";
import { toast } from 'sonner';
import { BsFire, BsFillEmojiSurpriseFill } from "react-icons/bs";
import { RiEmotionHappyLine } from "react-icons/ri";
import { TbMoodAngryFilled } from "react-icons/tb";
import { FaRegSadTear } from "react-icons/fa";
import { GiTrade } from "react-icons/gi";
import { resellFormSchema, upsellFormSchema } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { createUpsell } from '@/app/actions/createUpsell';
import { createResell } from '@/app/actions/createResell';
import { createFlag } from '@/app/actions/createFlag';
import { createRating } from '@/app/actions/createRating';
import { useRootUser } from "@/hooks/useRootUser";
import { useBankDetails } from "@/hooks/useBankDetails";
import { guestUser, RootUser } from "@/lib/server/getUserCached";
import { useUser } from "@/hooks/use-auth";
import { toggleLike } from "@/app/actions/toggleLike";
import { createComment } from "@/app/actions/createComment";
import FeedCard from "./feed-card";
import UpsellModal from "./circles-post/modals/upsell-modal";
import UpsellSuccessModal from "./circles-post/modals/upsell-success-modal";
import ResellModal from "./circles-post/modals/create-upsell-modal";
import ResellSuccessModal from "./circles-post/modals/resell-success-modal";
import BuyModal from "./circles-post/modals/buy-modal";
import UserBankDetailsModal from "./circles-post/modals/user-bank-details-modal";
import ModerateModal from "./circles-post/modals/moderate-modal";
import { FormattedContent } from "@/types/mbSchema";

// ─── Types & Constants ──────────────────────────────────────────────────────

interface FeedCardWrapperProps {
    item: FormattedContent;
    currentUserId: string | null;
    onLike: (id: string, currentlyLiked: boolean) => void;
    onComment: (id: string) => void;
    userDetails: RootUser | null;
}

type UpsellFormValues = z.infer<typeof upsellFormSchema>
type ResellPageFormValues = z.infer<typeof resellFormSchema>

function toNumber(input: string): number {
    if (!input) return NaN;
    const cleaned = input.replace(/[^0-9.]/g, "");
    return parseFloat(cleaned);
}

function customSlug(str: string): string {
    return str && typeof str === 'string'
        ? str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        : 'untitled';
}

function formatCurrencyIntl(numStr: string | number | undefined | null): string {
    if (!numStr) return "₦0";
    const strValue = typeof numStr === 'number' ? numStr.toString() : numStr;
    const number = parseFloat(strValue.replace(/[^0-9.-]/g, ""));
    if (isNaN(number)) return "₦0";
    return "₦" + new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(number);
}

const resolveTypeFromLabel = (label: string): string => {
    const lower = label.toLowerCase();
    if (lower.includes('violent')) return 'Violent Content';
    if (lower.includes('illegal')) return 'Illegal Content';
    return 'Offensive Content';
};

const resolveMessageFromLabel = (label: string): string => {
    const lower = label.toLowerCase();
    if (lower.includes('violent')) return 'Dangerous Content Reported by User';
    if (lower.includes('illegal')) return 'Illegal Content Reported by User';
    return 'Offensive Content Reported by User';
};

export const contentPostButtons = [
    {
        label: 'Buy',
        icon: ShoppingCart,
        action: '',
        value: '10M',
    },
    {
        label: 'Upsell',
        icon: FaMoneyBillTrendUp,
        action: '',
        value: '360k',
    },
    {
        label: 'Resell',
        icon: GiTrade,
        action: '',
        value: '28M',
    },
]

export const emojiOptions = [
    { label: 'Fire', type: 'Fire', icon: BsFire },
    { label: 'Heart', type: 'Love', icon: Heart },
    { label: 'Happy', type: 'Happy', icon: RiEmotionHappyLine },
    { label: 'Surprised', type: 'Surprised', icon: BsFillEmojiSurpriseFill },
    { label: 'Sad', type: 'Sad', icon: FaRegSadTear },
    { label: 'Angry', type: 'Angry', icon: TbMoodAngryFilled },
]

const moderateSelectCTAs = [
    { label: ' Is it offensive to you?' },
    { label: 'is it illegal?' },
    { label: 'Is it Violent?' }
]

// ─── Component ──────────────────────────────────────────────────────────────

export function FeedCardWrapper({
    item,
    currentUserId,
    onLike,
    onComment,
    userDetails: initialUserDetails,
}: FeedCardWrapperProps) {
    const router = useRouter();
    const { isSignedIn, isLoaded } = useUser();
    const { mutateRootUser: mutateUserDetails, isLoading: rootUserLoading, rootUser: rootUserDetails } = useRootUser();

    const userDetails = rootUserDetails || initialUserDetails;

    // ── Bank Details Hook ────────────────────────────────────────────────────
    const bankDetails = useBankDetails({
        userDetails,
        mutateUserDetails,
    });

    // ── Emoji/Like State ─────────────────────────────────────────────────────
    const userLike = item.likes?.find(like => like.userId === userDetails?.id)
    const [selectedEmoji, setSelectedEmoji] = useState(userLike ?? null)
    const [emojiCount, setEmojiCount] = useState(item.likes?.length || 0)
    const [emojiDisabled, setEmojiDisabled] = useState(false)
    const [openEmojiDropdown, setOpenEmojiDropdown] = useState(false)

    // ── Rating State ─────────────────────────────────────────────────────────
    const userRating = (item as any).ratings?.find((rating: any) => rating.userId === userDetails?.id)
    const [rating, setRating] = useState(userRating?.rating || 0)
    const [ratingCount, setRatingCount] = useState((item as any).ratings?.length || 0)
    const [ratingDisabled, setRatingDisabled] = useState(false)
    const [openRatingDropdown, setOpenRatingDropdown] = useState(false)

    // ── Moderation State ─────────────────────────────────────────────────────
    const [moderateModal, setModerateModal] = useState(false)
    const [moderating, setModerating] = useState(false)
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [selected, setSelected] = useState<Record<string, { checked: boolean; reason: string; type: string; message: string }>>({})

    // ── Comment State ────────────────────────────────────────────────────────
    const [comment, setComment] = useState("")
    const [sendingComment, setSendingComment] = useState(false)

    // ── Buy/Sell/Resell State ────────────────────────────────────────────────
    const [buyModal, setBuyModal] = useState(false)
    const [openUpsellModal, setOpenUpsellModal] = useState(false)
    const [upsellingActive, setUpsellingActive] = useState(false)
    const [upsellSuccessOpen, setUpsellSuccessOpen] = useState(false)
    const [resellingActive, setResellingActive] = useState(false)
    const [buyActive, setBuyActive] = useState(false)
    const [resellSuccessOpen, setResellSuccessOpen] = useState(false)
    const [resellModal, setResellModal] = useState(false)
    const [buyStoppedCreateChatRoomStart, setBuyStoppedCreateChatRoomStart] = useState(false)
    const [userBankDetailsModal, setUserBankDetailsModal] = useState(false)

    // ── IDs & URLs ───────────────────────────────────────────────────────────
    const [refCode, setRefCode] = useState(userDetails?.refCode || '')
    const [copied, setCopied] = useState(false)
    const [upsellId, setUpsellId] = useState('')
    const [resellId, setResellId] = useState('')
    const [buyId, setBuyId] = useState('')

    const slug = customSlug(typeof item.title === 'string' && item.title.trim() ? item.title : 'untitled');

    // ── Extract Numbers ─────────────────────────────────────────────────────
    const extractNumber = (price: string | number): number => {
        if (typeof price === "number") return price;
        const numeric = price.replace(/[^\d.]/g, "");
        return Number(numeric);
    };

    const basePrice =
        item.salePrice && extractNumber(item.salePrice as any) > 0
            ? extractNumber(item.salePrice as any)
            : extractNumber(item.price as any);

    const commissionInNumbers = extractNumber(item.commissionAmount ?? "0");

    const truePercentageCommission =
        (item.commissionType || "").toLowerCase() !== "fixed"
            ? (commissionInNumbers / 100) * basePrice
            : 0;

    const trueFixedCommission =
        (item.commissionType || "").toLowerCase() === "fixed"
            ? formatCurrencyIntl(item.commissionAmount)
            : 0;

    const validPercentCommission =
        (item.commissionType || "").toLowerCase() === "percentage"
            ? formatCurrencyIntl(truePercentageCommission ?? 0)
            : 0;

    const trueCommissionPopover =
        (item.commissionType || "").toLowerCase() === "fixed"
            ? formatCurrencyIntl(commissionInNumbers) : validPercentCommission;

    // ── Forms ────────────────────────────────────────────────────────────────
    const defaultValues: UpsellFormValues = {
        upsellerId: userDetails?.id || '',
        originalPrice: String(item.price),
        upsellPrice: 0,
        contentId: item.id,
    };

    const resellDefaultValues: ResellPageFormValues = {
        resellerId: userDetails?.id || '',
        contentId: item.id,
        originalPrice: String(item.price),
        commission: item.commissionAmount != null ? String(item.commissionAmount) : '',
        commissionType: item.commissionType || '',
    };

    const upsellForm = useForm({
        resolver: zodResolver(upsellFormSchema),
        defaultValues: defaultValues,
    });

    const resellForm = useForm({
        resolver: zodResolver(resellFormSchema),
        defaultValues: resellDefaultValues,
    })

    // ── Handlers ─────────────────────────────────────────────────────────────

    const handleEmojiClick = async (emoji: any) => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        const previousEmoji = selectedEmoji
        const previousCount = emojiCount
        const isAlreadySelected = selectedEmoji?.type === emoji.type

        // Optimistic UI
        if (isAlreadySelected) {
            setSelectedEmoji(null)
            setEmojiCount(prev => Math.max(prev - 1, 0))
        } else {
            setSelectedEmoji(emoji)
            if (!previousEmoji) setEmojiCount(prev => prev + 1)
        }

        setEmojiDisabled(true)
        setOpenEmojiDropdown(false)

        try {
            await toggleLike({
                clerkId: userDetails.clerkId,
                contentId: item.id,
                userId: userDetails.id,
                type: isAlreadySelected ? null : emoji.type
            })
            setEmojiDisabled(false)
            toast.success("Content Liked")
        } catch (err) {
            console.error(err)
            toast.error('Failed to react, reverting…')
            setSelectedEmoji(previousEmoji)
            setEmojiCount(previousCount)
            setEmojiDisabled(false)
        }
    }

    const handleRatingClick = async (newRating: number) => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        const previousRating = rating
        const previousCount = ratingCount
        const isAlreadySelected = rating === newRating

        // Optimistic UI
        if (isAlreadySelected) {
            setRating(0)
            setRatingCount((prev: number) => Math.max(prev - 1, 0))
        } else {
            const wasUnrated = rating === 0
            setRating(newRating)
            if (wasUnrated) setRatingCount((prev: number) => prev + 1)
        }

        setRatingDisabled(true)
        setOpenRatingDropdown(false)

        try {
            await createRating({
                clerkId: userDetails.clerkId,
                contentId: item.id,
                userId: userDetails.id,
                rating: isAlreadySelected ? 0 : newRating,
            })
            setRatingDisabled(false)
            toast.success("Content Rated")
        } catch (err) {
            console.error(err)
            toast.error('Failed to rate, reverting…')
            setRating(previousRating)
            setRatingCount(previousCount)
            setRatingDisabled(false)
        }
    }

    const handleSendComment = async () => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        if (!comment.trim()) {
            toast.error('Comment cannot be empty');
            return;
        }

        setSendingComment(true)

        try {
            const data = {
                userId: userDetails.id,
                contentId: item.id,
                message: comment
            }
            const res = await createComment(data)

            if (!res) throw new Error("Failed to add comment");

            setComment("");
            toast.success("Comment sent!");
            router.refresh()
        } catch (err: any) {
            console.error(err);
            toast.error("Failed to send comment");
        } finally {
            setSendingComment(false)
        }
    };

    const onUpsellSubmit = async (data: UpsellFormValues) => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        if (!bankDetails.hasBankState) {
            toast.error("Please set up your bank details before creating an upsell.");
            setOpenUpsellModal(false);
            setTimeout(() => {
                setUserBankDetailsModal(true);
            }, 300);
            return;
        }

        const salePrice = item.salePrice ? extractNumber(item.salePrice as any) : null
        const truePrice = (salePrice && salePrice > 0) ? salePrice : extractNumber(item.price as any);

        if (!refCode) {
            toast.error("Missing refCode. Please check your network and try again.")
            return;
        }

        if (data.upsellPrice <= truePrice) {
            toast.error("The Upsell price must be higher than the vendor's price")
            upsellForm.setError('upsellPrice', {
                type: 'manual',
                message: 'The Upsell Price must be greater than the original price'
            })
            return;
        }

        try {
            setUpsellingActive(true)

            const finalData = {
                ...data,
                originalPrice: truePrice,
            };

            const createUpsellDb = await createUpsell(finalData);

            if (!createUpsellDb) {
                console.log('❌ No response from createUpsell');
                throw new Error('No upsell returned');
            }

            setUpsellId(createUpsellDb.id)
            setOpenUpsellModal(false);
            toast.success('Your upsell has been created!');

            setTimeout(() => {
                setUpsellSuccessOpen(true);
            }, 2000);

        } catch (error) {
            console.error('❌ ERROR in upsell creation:', error);
            toast.error('Failed to create upsell')
        } finally {
            setUpsellingActive(false)
            console.log('⏳ Loading state set to false');
        }
    }

    const onResellSubmit = async (data: ResellPageFormValues) => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }

        if (!bankDetails.hasBankState) {
            toast.error("Please set up your bank details before creating a resell.");
            setResellModal(false);
            setTimeout(() => {
                setUserBankDetailsModal(true);
            }, 300);
            return;
        }

        const salePrice = item.salePrice ? extractNumber(item.salePrice as any) : null
        const truePrice = salePrice ?? extractNumber(item.price as any);
        const trueCommission = toNumber(item.commissionAmount as any || '0');
        const commissionType = (item.commissionType || '').toLowerCase();
        const isPercentage = commissionType === 'percentage';

        if (!refCode) {
            toast.error("Missing refCode. Please check your network and try again.");
            return;
        }

        if (!trueCommission || trueCommission === 0) {
            toast.error("This content has no commission set for reselling.");
            return;
        }

        const actualCommission = isPercentage
            ? (trueCommission / 100) * truePrice
            : trueCommission;

        const resellPrice = truePrice + actualCommission;

        try {
            setResellingActive(true);

            const finalData = {
                ...data,
                originalPrice: resellPrice,
                commission: trueCommission,
                fixedCommission: actualCommission
            };

            const createResellDb = await createResell(finalData);
            if (!createResellDb) throw new Error('Failed to create resell');

            setResellId(createResellDb.id);
            setResellModal(false);
            toast.success('Your resell has been created!');
            setTimeout(() => {
                setResellSuccessOpen(true);
            }, 2000);
        } catch (error) {
            console.error('Resell creation error:', error);
            toast.error('Failed to create resell. Please try again.');
        } finally {
            setResellingActive(false);
        }
    };

    const startBuyCheckout = async () => {
        try {
            if (!isLoaded || rootUserLoading) {
                toast.info('Fetching authorization. Please try again in some seconds');
                setBuyModal(false);
                return;
            }

            if (!isSignedIn) {
                toast.error('Please sign in to continue');
                setBuyModal(false);

                return
            }

            if (!userDetails?.id) {
                toast.error('Unauthorized!. Be like na network or something but try reloading your page');
                setBuyModal(false);
                return;
            }

            if (item.user.id == userDetails.id) {
                toast.error('Park well! You cannot buy your own content!');
                setBuyModal(false);
                return;
            }

            setBuyActive(true);

            const finalData = { contentId: item.id, buyerCustomerId: userDetails.id };
            const createBuyDb = await fetch('/api/create-buy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData),
            }).then(res => res.json());

            if (createBuyDb?.error) throw new Error(createBuyDb.error);

            setBuyId(createBuyDb.id);
            toast.success('Creating your checkout page...');
            setBuyStoppedCreateChatRoomStart(true)

            let response: Response | null = null;

            try {
                response = await Promise.race([
                    fetch('/api/create-chat-room', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ buyId: createBuyDb.id }),
                    }),
                    new Promise<Response>((_, reject) =>
                        setTimeout(() => reject(new Error('Chat room creation timed out')), 50000)
                    ),
                ]);
            } catch (err: any) {
                console.error('Chat room creation failed:', err);
                toast.error(err.message || 'Failed to create chat room');
                setBuyStoppedCreateChatRoomStart(false)
                setBuyActive(false);
                setBuyModal(false);
                return;
            }

            if (!response || !response.ok) {
                const data = response ? await response.json() : { error: 'No response from server' };
                toast.error(data.error || 'Failed to create chat room');
                setBuyActive(false);
                setBuyModal(false);
                return;
            }

            const data = await response.json() as { roomId?: string; error?: string };

            if (!data.roomId) {
                throw new Error(data.error || 'Failed to create chat room');
            }

            await new Promise((r) => setTimeout(r, 100));
            router.push(`/circles/checkout?room=${data.roomId}`);
        } catch (err: any) {
            console.error('Checkout error:', err);
            toast.error(err.message || 'Checkout failed');
            setBuyActive(false);
            setBuyModal(false);
        }
    };

    const toggleSelection = (label: string) => {
        setSelected((prev: any) => {
            const current = prev[label];
            const newChecked = !current?.checked;

            return {
                ...prev,
                [label]: {
                    checked: newChecked,
                    type: resolveTypeFromLabel(label),
                    reason: newChecked ? current?.reason || "" : "",
                    message: resolveMessageFromLabel(label)
                }
            };
        });
    };

    const setReason = (label: string, reason: string) => {
        setSelected((prev: any) => ({
            ...prev,
            [label]: { ...prev[label], reason }
        }))
    }

    const handleModerateSave = async () => {
        if (!isLoaded || rootUserLoading) {
            toast.info('Fetching authorization. Please try again in some seconds');
            return;
        }

        if (!isSignedIn) {
            toast.error('Please sign in to continue');
            return
        }

        const invalidFlags = Object.values(selected).filter(
            (item) => item.checked && !item.reason.trim()
        );

        if (invalidFlags.length > 0) {
            toast.error('Please provide a reason for every selected moderation option.');
            return;
        }

        if (!userDetails?.id) {
            toast.error('Unauthorized!. Be like na network or something but try reloading your page');
            return;
        }
        setModerating(true);

        try {
            await createFlag({
                flaggerId: userDetails.id,
                contentId: item.id,
                selected,
            });

            setSelected({});
            toast.success(
                'Successfully moderated. A message has been sent to the content creator and our platform.'
            );
            setModerateModal(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to save moderation flag.');
        } finally {
            setModerating(false);
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            toast.success('Upsell link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    const handleResellCopy = async () => {
        try {
            await navigator.clipboard.writeText(resellShareUrl);
            setCopied(true);
            toast.success('Resell link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    const shareUrl = `https://marketblack.ng/circles/contents/${slug}-${item.id}?ref=${refCode}&up=${upsellId}`;
    const resellShareUrl = `https://marketblack.ng/circles/contents/${slug}-${item.id}?ref=${refCode}&res=${resellId}`;

    // ── Effects ──────────────────────────────────────────────────────────────

    useEffect(() => {
        if (userBankDetailsModal && !bankDetails.banksFetched) {
            bankDetails.fetchBanks();
        }
    }, [userBankDetailsModal, bankDetails.banksFetched, bankDetails.fetchBanks, bankDetails]);

    useEffect(() => {
        if (userDetails?.refCode) {
            setRefCode(userDetails.refCode);
        }
    }, [userDetails]);

    useEffect(() => {
        if (resellModal && userDetails?.id) {
            resellForm.reset({
                resellerId: userDetails.id,
                originalPrice: String(item.price),
                contentId: item.id,
                commission: item.commissionAmount || '',
                commissionType: item.commissionType || '',
            });
        }
    }, [resellModal, userDetails, item, resellForm]);

    useEffect(() => {
        if (userDetails?.id) {
            upsellForm.reset({
                upsellerId: userDetails.id,
                originalPrice: String(item.price),
                upsellPrice: 0,
                contentId: item.id,
            });
        }
    }, [userDetails, item, upsellForm]);

    const handleBankSaveClick = async () => {
        const success = await bankDetails.handleBankSave();
        if (success) {
            setUserBankDetailsModal(false);
            bankDetails.resetBankForm();
        }
    };


    // ── Render ──────

    return (
        <>
            <FeedCard
                item={item}
                currentUserId={currentUserId}
                onLike={onLike}
                onComment={onComment}
                canEdit={currentUserId === item.user?.id}
                isSignedIn={isSignedIn}
                openSignIn={() => { }}
                userDetails={userDetails ?? guestUser}

                setModerateModal={setModerateModal}
                setBuyModal={setBuyModal}
                setResellModal={setResellModal}
                setOpenUpsellModal={setOpenUpsellModal}

                // emojis
                emojiCount={emojiCount}
                openEmojiDropdown={openEmojiDropdown}
                setOpenEmojiDropdown={setOpenEmojiDropdown}
                onEmojiClick={handleEmojiClick}

                // rating
                openRatingDropdown={openRatingDropdown}
                setOpenRatingDropdown={setOpenRatingDropdown}
                rating={rating}
                ratingCount={ratingCount}
                handleRatingClick={handleRatingClick}
                ratingDisabled={ratingDisabled}

                //Commision
                commissionInNumbers={commissionInNumbers}
                trueCommissionPopover={trueCommissionPopover}
                truePercentageCommission={truePercentageCommission}

                // comments
                comment={comment}
                setComment={setComment}
                sendingComment={sendingComment}
                handleSendComment={handleSendComment}
            />

            {/* MODALS */}
            <ModerateModal
                open={moderateModal}
                setOpen={setModerateModal}
                moderateSelectCTAs={moderateSelectCTAs}
                selected={selected}
                toggleSelection={toggleSelection}
                setReason={setReason}
                handleSave={handleModerateSave}
                moderating={moderating}
                setSelected={setSelected}
            />

            <UpsellModal
                open={openUpsellModal}
                content={item as any}
                setOpen={setOpenUpsellModal}
                form={upsellForm}
                onSubmit={onUpsellSubmit}
                upsellingActive={upsellingActive}
            />

            <UpsellSuccessModal
                open={upsellSuccessOpen}
                setOpen={setUpsellSuccessOpen}
                shareUrl={shareUrl}
                copied={copied}
                handleCopy={handleCopy}
            />

            <ResellModal
                open={resellModal}
                setOpen={setResellModal}
                resellForm={resellForm}
                onResellSubmit={onResellSubmit}
                resellingActive={resellingActive}
                content={item as any}
            />

            <ResellSuccessModal
                open={resellSuccessOpen}
                setOpen={setResellSuccessOpen}
                resellShareUrl={resellShareUrl}
                copied={copied}
                handleResellCopy={handleResellCopy}
            />

            <BuyModal
                open={buyModal}
                setOpen={setBuyModal}
                buyActive={buyActive}
                startBuyCheckout={startBuyCheckout}
                content={item}
                buyStoppedCreateChatRoomStart={buyStoppedCreateChatRoomStart}
            />

            <UserBankDetailsModal
                open={userBankDetailsModal}
                setOpen={setUserBankDetailsModal}
                selectedBank={bankDetails.selectedBank}
                setSelectedBank={bankDetails.setSelectedBank}
                bankSearch={bankDetails.bankSearch}
                setBankSearch={bankDetails.setBankSearch}
                isDropdownOpen={isDropdownOpen}
                setIsDropdownOpen={setIsDropdownOpen}
                filteredBanks={bankDetails.filteredBanks}
                accountNumber={bankDetails.accountNumber}
                setAccountNumber={bankDetails.setAccountNumber}
                accountName={bankDetails.accountName}
                isVerifying={bankDetails.isVerifying}
                isSaving={bankDetails.isSaving}
                error={bankDetails.error}
                handleBankSave={handleBankSaveClick}
            />
        </>
    );
}
