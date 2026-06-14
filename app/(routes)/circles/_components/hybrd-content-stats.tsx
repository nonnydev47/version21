/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Info,
    Package,
    MapPin,
    DollarSign,
    Image as ImageIcon,
    Video,
    ShoppingCart,
    Loader2,
    ChevronLeft,
    ChevronRight,
    ExternalLink
} from 'lucide-react';
import { FeedContent } from '@/contexts/feed-context';
import { FormattedContent, RawContent } from '@/types/mbSchema';

type CommentShape = {
    id: string;
};

type ContentShape = {
    id: string;
    user?: { username?: string | null; profilePicture?: string | null };
    title?: string;
    description?: string | null;
    imageLinks?: string[] | null;
    videoLink?: string | null;
    links?: string[] | null;
    interactions?: any[];
    likes?: any[];
    comments?: CommentShape[];
    commentsCount?: number;
    type?: string;
    ratings?: any[];
    commissionAmount?: string | number | null;
    commissionType?: string | null;
    price?: string | number | null;
    salePrice?: string | number | null;
    location?: string | null;
    createdAt?: string | Date | null;
    buys?: any[];
    product?: {
        id?: string;
        quantity?: number;
        name?: string;
        brand?: string;
        model?: string;
        condition?: string;
        category?: string;
        subCategory?: string;
        colors?: string[];
        sizes?: string[];
        material?: string;
        dimensions?: string;
        technicalSpecifications?: string[];
        specialFeatures?: string[];
        images?: string[];
        warranty?: string;
        shippingMethod?: string;
        deliveryTime?: string;
        returnPolicy?: string;
    };
    channels?: string[];
    _optimistic?: boolean;
};

interface FullContent extends Omit<FormattedContent, 'product'> {
    product: FormattedContent['product'] & {
        category?: string | null;
        subCategory?: string | null;
        colors?: string[];
        material?: string | null;
        dimensions?: string | null;
        warranty?: string | null;
        shippingMethod?: string | null;
        deliveryTime?: string | null;
        returnPolicy?: string | null;
        technicalSpecifications?: string[];
        specialFeatures?: string[];
        images?: string[];
    } | null;
}


type ContentStatsProps = {
    content: FormattedContent;
    showContentStats: boolean;
};

const parsePrice = (price?: string | number | null) => {
    if (!price) return 0;

    // If it's already a number, return it
    if (typeof price === 'number') return price;

    // Remove currency symbol and commas, then parse
    const cleaned = price.replace(/[₦,]/g, '').trim();
    const parsed = parseFloat(cleaned);

    return isNaN(parsed) ? 0 : parsed;
};

export function ContentStats({ content, showContentStats }: ContentStatsProps) {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [fullContent, setFullContent] = useState<FullContent | null>(null);
    const [loading, setLoading] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const fetchFullContent = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/content/${content.id}`);
            const data: FullContent = await response.json();
            setFullContent(data);
        } catch (error) {
            console.error('Error fetching content:', error);
            setFullContent(content as unknown as FullContent);
        } finally {
            setLoading(false);
        }
    }, [content]);

    useEffect(() => {
        if (detailsOpen && !fullContent) {
            fetchFullContent();
        }
    }, [detailsOpen, fullContent, fetchFullContent]);

    const displayContent = fullContent ?? content;
    const fullDisplayContent = displayContent as FullContent;
    const priceValue = parsePrice(displayContent.salePrice) || parsePrice(displayContent.price);
    const contentCommission = displayContent.commissionAmount ?
        parsePrice(displayContent.commissionAmount) : null;
    const stockQuantity = displayContent.product?.quantity;

    // Image carousel
    const images = displayContent.imageLinks?.filter(Boolean) || [];
    const hasMultipleImages = images.length > 1;

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    if (!showContentStats) return null;

    return (
        <div className="space-y-3 mt-3.5 border-t border-gray-200 dark:border-gray-800 px-1 pt-1.5">
            {/* Compact Info */}
            <div className="space-y-2">
                {displayContent.title && (
                    <div className="flex items-center justify-between gap-x-4">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Title
                        </span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                            {displayContent.title}
                        </span>
                    </div>
                )}

                {displayContent.user?.username && (
                    <div className="flex items-center justify-between gap-x-4">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Author
                        </span>
                        <Link
                            href={`/circles/profile/${displayContent.user.username}`}
                            className="hover:underline line-clamp-1"
                        >
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                {displayContent.user.username}
                            </span>
                        </Link>
                    </div>
                )}

                {/* Price */}
                <div className="flex items-center justify-between gap-x-4">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{content.salePrice ? "Sale Price" : "Price"}</span>
                    <span className="text-sm font-bold font-inter text-green-600 dark:text-green-400">
                        {content.salePrice || content.price}
                    </span>
                </div>

                {/* Stock */}
                {displayContent.product?.quantity != null && (
                    <div className="flex items-center justify-between gap-x-4">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Stock</span>
                        <Badge
                            variant={displayContent.product.quantity > 0 ? "default" : "destructive"}
                            className="text-xs"
                        >
                            {displayContent.product.quantity > 1
                                ? `${displayContent.product.quantity} units`
                                : displayContent.product.quantity === 1
                                    ? '1 unit'
                                    : 'Out of stock'}
                        </Badge>
                    </div>
                )}
            </div>

            {/* View All Details Button */}
            <Sheet open={detailsOpen} onOpenChange={(isOpen) => {
                setDetailsOpen(isOpen);
            }}
            >
                <SheetTrigger asChild>
                    <Button
                        variant="outline"
                        className="w-full mt-3 flex items-center justify-center gap-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <Info className="w-4 h-4" />
                        View All Details
                    </Button>
                </SheetTrigger>

                <SheetContent
                    side="right"
                    className="w-[85%] max-w-[420px] h-full flex flex-col overflow-hidden p-0 bg-white dark:bg-[#0a0a0a]"
                >
                    {loading ? (
                        <div className="flex flex-col gap-4 p-6 pt-10">
                            <Skeleton className="h-6 w-2/3" />
                            <Skeleton className="h-40 w-full rounded-2xl" />
                            <Skeleton className="h-24 w-full rounded-2xl" />
                            <Skeleton className="h-24 w-full rounded-2xl" />
                            <div className="flex items-center justify-center py-6">
                                <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* ───── HEADER (sticky, non-scroll) ───── */}
                            <div className="shrink-0 sticky top-0 z-10 bg-white dark:bg-[#0a0a0a] border-b border-gray-100 dark:border-gray-800 px-5 pt-6 pb-4 space-y-3">
                                {/* Title + type */}
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="text-base font-bold text-gray-900 dark:text-white leading-snug line-clamp-2 flex-1">
                                        {displayContent.title}
                                    </h2>

                                    {displayContent.type && (
                                        <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                                            {displayContent.type}
                                        </span>
                                    )}
                                </div>

                                {/* Price + commission */}
                                <div className="flex items-end gap-3 flex-wrap">
                                    {priceValue > 0 && (
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                                                {content.salePrice ? "Sale price" : "Price"}
                                            </span>
                                            <span className="text-2xl font-black text-gray-900 dark:text-white tabular-nums">
                                                ₦{priceValue.toLocaleString("en-NG")}
                                            </span>

                                            {content.salePrice && content.price && (
                                                <span className="text-xs text-gray-400 line-through">
                                                    {content.price}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {contentCommission != null && contentCommission > 0 && (
                                        <div className="flex flex-col ml-auto items-end">
                                            <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                                                Your cut
                                            </span>
                                            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                                                {content.commissionType === "Fixed" ? "₦" : ""}
                                                {parsePrice(contentCommission).toLocaleString("en-NG")}
                                                {content.commissionType !== "Fixed" ? "%" : ""}
                                            </span>
                                            <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                                {displayContent.commissionType} commission
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Stock */}
                                {stockQuantity != null && (
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`w-1.5 h-1.5 rounded-full ${stockQuantity > 0 ? "bg-emerald-500" : "bg-red-500"
                                                }`}
                                        />
                                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                            {stockQuantity > 1
                                                ? `${stockQuantity} units in stock`
                                                : stockQuantity === 1
                                                    ? "1 unit left"
                                                    : "Out of stock"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* ───── SCROLLABLE BODY ───── */}
                            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-6 pb-10">
                                {/* MEDIA */}
                                {images.length > 0 && (
                                    <section className="space-y-3">
                                        <SectionLabel
                                            icon={<ImageIcon className="w-3.5 h-3.5" />}
                                            title="Media"
                                        />

                                        <div className="relative bg-gray-100 dark:bg-gray-900 rounded-2xl overflow-hidden aspect-square">
                                            <Image
                                                src={images[currentImageIndex]}
                                                alt={`Image ${currentImageIndex + 1}`}
                                                fill
                                                className="object-cover"
                                            />

                                            {hasMultipleImages && (
                                                <>
                                                    <button
                                                        onClick={prevImage}
                                                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1.5"
                                                    >
                                                        <ChevronLeft className="w-4 h-4" />
                                                    </button>

                                                    <button
                                                        onClick={nextImage}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1.5"
                                                    >
                                                        <ChevronRight className="w-4 h-4" />
                                                    </button>

                                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                                        {images.map((_, idx) => (
                                                            <button
                                                                key={idx}
                                                                onClick={() => setCurrentImageIndex(idx)}
                                                                className={`h-1.5 rounded-full ${idx === currentImageIndex
                                                                    ? "bg-white w-5"
                                                                    : "bg-white/40 w-1.5"
                                                                    }`}
                                                            />
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {displayContent.videoLink && (
                                            <a
                                                href={displayContent.videoLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2"
                                            >
                                                <Video className="w-4 h-4" />
                                                Watch video
                                            </a>
                                        )}
                                    </section>
                                )}

                                {/* DESCRIPTION */}
                                {displayContent.description && (
                                    <section className="space-y-2">
                                        <SectionLabel
                                            icon={<Info className="w-3.5 h-3.5" />}
                                            title="Description"
                                        />

                                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                                            {displayContent.description}
                                        </p>
                                    </section>
                                )}

                                {/* PRODUCT INFO */}
                                <section className="space-y-2">
                                    <SectionLabel
                                        icon={<Package className="w-3.5 h-3.5" />}
                                        title="Product info"
                                    />

                                    <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden divide-y">
                                        {displayContent.product?.name && (
                                            <InfoRow label="Name" value={displayContent.product.name} />
                                        )}

                                        {displayContent.product?.brand && (
                                            <InfoRow label="Brand" value={displayContent.product.brand} pill />
                                        )}

                                        {displayContent.product?.model && (
                                            <InfoRow label="Model" value={displayContent.product.model} />
                                        )}

                                        {displayContent.product?.condition && (
                                            <InfoRow
                                                label="Condition"
                                                value={displayContent.product.condition}
                                                pill
                                            />
                                        )}
                                    </div>
                                </section>

                                {/* LINKS */}
                                {displayContent.links?.length > 0 && (
                                    <section className="space-y-2">
                                        <SectionLabel
                                            icon={<ExternalLink className="w-3.5 h-3.5" />}
                                            title="Links"
                                        />

                                        <div className="space-y-2">
                                            {displayContent.links.map((link, idx) => (
                                                <a
                                                    key={idx}
                                                    href={link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex justify-between text-sm text-blue-600 dark:text-blue-400 bg-gray-50 dark:bg-gray-900/50 rounded-xl px-4 py-3"
                                                >
                                                    <span className="truncate">{link}</span>
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* Specifications */}
                                {
                                    (fullDisplayContent.product?.colors?.length ||
                                        displayContent.product?.sizes?.length ||
                                        fullDisplayContent.product?.material ||
                                        fullDisplayContent.product?.dimensions ||
                                        fullDisplayContent.product?.warranty
                                    ) && (
                                        <section className="space-y-2">
                                            <SectionLabel icon={<Package className="w-3.5 h-3.5" />} title="Specifications" />

                                            <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
                                                {fullDisplayContent.product?.colors && fullDisplayContent.product.colors.length > 0 && (
                                                    <div className="flex items-start justify-between gap-3 px-4 py-3">
                                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0 pt-0.5">Colors</span>
                                                        <div className="flex flex-wrap gap-1.5 justify-end">
                                                            {fullDisplayContent.product.colors.map((color, idx) => (
                                                                <span key={idx} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                                                                    {color}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {displayContent.product?.sizes && displayContent.product.sizes.length > 0 && (
                                                    <div className="flex items-start justify-between gap-3 px-4 py-3">
                                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0 pt-0.5">Sizes</span>
                                                        <div className="flex flex-wrap gap-1.5 justify-end">
                                                            {displayContent.product.sizes.map((size, idx) => (
                                                                <span key={idx} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                                                                    {size}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {fullDisplayContent.product?.material && (
                                                    <InfoRow label="Material" value={fullDisplayContent.product.material} />
                                                )}
                                                {fullDisplayContent.product?.dimensions && (
                                                    <InfoRow label="Dimensions" value={fullDisplayContent.product.dimensions} />
                                                )}
                                                {fullDisplayContent.product?.warranty && (
                                                    <InfoRow label="Warranty" value={fullDisplayContent.product.warranty} />
                                                )}
                                            </div>
                                        </section>
                                    )
                                }

                                {/* Shipping & Returns */}
                                {
                                    (fullDisplayContent.product?.shippingMethod ||
                                        fullDisplayContent.product?.deliveryTime ||
                                        fullDisplayContent.product?.returnPolicy) && (
                                        <section className="space-y-2">
                                            <SectionLabel icon={<ShoppingCart className="w-3.5 h-3.5" />} title="Shipping & returns" />

                                            <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
                                                {fullDisplayContent.product?.shippingMethod && (
                                                    <InfoRow label="Method" value={fullDisplayContent.product.shippingMethod} />
                                                )}
                                                {fullDisplayContent.product?.deliveryTime && (
                                                    <InfoRow label="Delivery" value={fullDisplayContent.product.deliveryTime} />
                                                )}
                                                {fullDisplayContent.product?.returnPolicy && (
                                                    <InfoRow label="Returns" value={fullDisplayContent.product.returnPolicy} />
                                                )}
                                            </div>
                                        </section>
                                    )
                                }

                                {/* Channels */}
                                {
                                    displayContent.channels && displayContent.channels.length > 0 && (
                                        <section className="space-y-2">
                                            <SectionLabel icon={<Info className="w-3.5 h-3.5" />} title="Channels" />
                                            <div className="flex flex-wrap gap-2">
                                                {displayContent.channels.map((channel, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium border border-gray-200 dark:border-gray-700"
                                                    >
                                                        {channel}
                                                    </span>
                                                ))}
                                            </div>
                                        </section>
                                    )
                                }
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet >
        </div >
    );
}

function SectionLabel({ icon, title }: { icon: React.ReactNode; title: string }) {
    return (
        <div className="flex items-center gap-2 pb-0.5">
            <span className="text-gray-400 dark:text-gray-500">{icon}</span>
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                {title}
            </span>
        </div>
    );
}

function InfoRow({
    label,
    value,
    pill = false,
}: {
    label: string;
    value: React.ReactNode;
    pill?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0">
                {label}
            </span>
            {pill && typeof value === 'string' ? (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold">
                    {value}
                </span>
            ) : (
                <span className="text-sm font-semibold text-gray-900 dark:text-white text-right">
                    {value}
                </span>
            )}
        </div>
    );
}