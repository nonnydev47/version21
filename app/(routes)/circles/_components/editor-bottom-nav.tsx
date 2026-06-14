/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { Menu, X } from "lucide-react";
import { toast } from "sonner";
import { createContentAttributes } from "@/lib/data";
import { Dispatch, SetStateAction, useCallback, useMemo, memo } from "react";
import { ProductDialog } from "./createModals/add-product-modal";
import { ImagePickerModal } from "./createModals/add-image-modal";
import PaletteModal from "./createModals/pallette-modal";
import { LinksModal } from "./createModals/linksModal";
import { SchedulePackModal } from "./createModals/schedule-pack-modal";
import { ResourcePackModal } from "./createModals/resource-pack-modal";
import { LocationModal } from "./createModals/location-modal";
import { PricingModal } from "./createModals/pricing-modal";
import { PollModal } from "./createModals/poll-modal";
import { RootUser } from "@/lib/server/getUserCached";

interface PageProps {
    showMore: boolean;
    imageFiles: File[];
    videoFile: File | null;
    setShowMore: Dispatch<SetStateAction<boolean>>;
    setImageFiles: Dispatch<SetStateAction<File[]>>;
    contentType: string | null;
    contentPoll: boolean;
    isPublishing: boolean;
    clickHandlers: Record<string, () => void>;
    isProductModalOpen: boolean;
    setIsProductModalOpen: Dispatch<SetStateAction<boolean>>;
    setSelectedProduct: Dispatch<SetStateAction<{
        id: string;
        name: string;
        images?: string[];
    } | null>>
    selectedProduct: {
        id: string;
        name: string;
        images?: string[] | undefined;
    } | null
    imagePreviews: string[];
    setImagePreviews: Dispatch<SetStateAction<string[]>>;
    isImageModalOpen: boolean;
    setIsImageModalOpen: Dispatch<SetStateAction<boolean>>;
    setVideoFile: Dispatch<SetStateAction<File | null>>;
    palletModalOpen: boolean;
    setPalletModalOpen: (open: boolean) => void;
    selectedPalette: string | null;
    setSelectedPalette: (val: string) => void;
    pollModalOpen: boolean;
    setPollModalOpen: (open: boolean) => void;
    setContentPoll: (val: boolean) => void;
    locationModalOpen: boolean;
    setLocationModalOpen: Dispatch<SetStateAction<boolean>>;
    location: string;
    setLocation: Dispatch<SetStateAction<string>>;
    loadingLocation: boolean;
    detectLocation: () => void;
    resourcePackModalOpen: boolean;
    setResourcePackModalOpen: Dispatch<SetStateAction<boolean>>;
    userDetails: RootUser | null;
    remainingById: Record<string, number>;
    setRemainingById: Dispatch<SetStateAction<Record<string, number>>>;
    activeTargeted: string | null;
    setActiveTargeted: Dispatch<SetStateAction<string | null>>;
    activeVisibility: string | null;
    setActiveVisibility: Dispatch<SetStateAction<string | null>>;
    schedulePackModalOpen: boolean;
    setSchedulePackModalOpen: Dispatch<SetStateAction<boolean>>;
    schedulerBeginTime: Date | null;
    setSchedulerBeginTime: Dispatch<SetStateAction<Date | null>>;
    linksModalOpen: boolean;
    setLinksModalOpen: Dispatch<SetStateAction<boolean>>;
    links: string[];
    handleLinkChange: (index: number, value: string) => void;
    addLinksField: () => void;
    removeLinksField: (index: number) => void;
    commissionType: 'Fixed' | 'Percentage' | '';
    setCommissionType: Dispatch<SetStateAction<'Fixed' | 'Percentage' | ''>>;
    commissionAmount: number | '';
    setCommissionAmount: Dispatch<SetStateAction<number | ''>>;
    price: number | '';
    setPrice: Dispatch<SetStateAction<number | ''>>;
    salePrice: number | '';
    setSalePrice: Dispatch<SetStateAction<number | ''>>;
    isPriceModalOpen: boolean;
    setPriceModalOpen: Dispatch<SetStateAction<boolean>>;
    setScheduledResourcePack: (resourceId: string, schedule: {
        date: Date;
        time: string;
    }) => void
    choices: string[];
    setChoices: Dispatch<SetStateAction<string[]>>;
    handleChoiceChange: (index: number, value: string) => void;
    removeChoiceField: (index: number) => void;
    addChoiceField: () => void;
    pollQuestion: string;
    setPollQuestion: Dispatch<SetStateAction<string>>;
}

export const EditorBottomNav = memo(function EditorBottomNav({
    showMore,
    setShowMore,
    contentType,
    contentPoll,
    isPublishing,
    clickHandlers,
    isProductModalOpen,
    setIsProductModalOpen,
    setSelectedProduct,
    selectedProduct,
    imageFiles,
    videoFile,
    setImageFiles,
    imagePreviews,
    setImagePreviews,
    isImageModalOpen,
    setIsImageModalOpen,
    setVideoFile,
    palletModalOpen,
    setPalletModalOpen,
    selectedPalette,
    setSelectedPalette,
    pollModalOpen,
    setPollModalOpen,
    setContentPoll,
    locationModalOpen,
    setLocationModalOpen,
    location,
    setLocation,
    loadingLocation,
    detectLocation,
    resourcePackModalOpen,
    setResourcePackModalOpen,
    userDetails,
    remainingById,
    setRemainingById,
    activeTargeted,
    setActiveTargeted,
    activeVisibility,
    setActiveVisibility,
    schedulePackModalOpen,
    setSchedulePackModalOpen,
    schedulerBeginTime,
    setSchedulerBeginTime,
    linksModalOpen,
    setLinksModalOpen,
    links,
    handleLinkChange,
    addLinksField,
    removeLinksField,
    commissionType,
    setCommissionType,
    commissionAmount,
    setCommissionAmount,
    price,
    setPrice,
    salePrice,
    setSalePrice,
    isPriceModalOpen,
    setPriceModalOpen,
    setScheduledResourcePack,
    choices,
    setChoices,
    handleChoiceChange,
    removeChoiceField,
    addChoiceField,
    pollQuestion,
    setPollQuestion
}: PageProps) {
    const raiseAmount = 0;
    // ✅ Memoize restrictions
    const restrictedForNonCommercial = useMemo(
        () => ["Add Product", "Commission", "Pricing"],
        []
    );

    // ✅ Memoize restriction checkers
    const isRestricted = useCallback(
        (label: string) => contentType !== "Commercial" && restrictedForNonCommercial.includes(label),
        [contentType, restrictedForNonCommercial]
    );

    const isPollRestricted = useCallback(
        (label: string) => contentPoll && [""].includes(label),
        [contentPoll]
    );

    // ✅ Memoize click handler
    const handleClick = useCallback(
        (attribute: any) => {
            if (isRestricted(attribute.label)) {
                return toast.error("This option is not available for Non-commercial posts.");
            }
            if (isPollRestricted(attribute.label)) {
                return toast.error("You cannot add this item with a poll.");
            }

            clickHandlers[attribute.label]?.();
        },
        [isRestricted, isPollRestricted, clickHandlers, setShowMore]
    );

    // ✅ Memoize toggle show more
    const toggleShowMore = useCallback(() => {
        setShowMore((prev) => !prev);
    }, [setShowMore]);

    // ✅ Memoize main attributes
    const mainAttributes = useMemo(() => createContentAttributes.slice(0, 4), []);
    const expandedAttributes = useMemo(() => createContentAttributes.slice(4), []);

    // ✅ Memoize modal close handlers
    const closeLocationModal = useCallback(() => setLocationModalOpen(false), [setLocationModalOpen]);
    const closeResourcePackModal = useCallback(() => setResourcePackModalOpen(false), [setResourcePackModalOpen]);
    const closeSchedulePackModal = useCallback(() => setSchedulePackModalOpen(false), [setSchedulePackModalOpen]);
    const closeLinksModal = useCallback(() => setLinksModalOpen(false), [setLinksModalOpen]);

    return (
        <div
            style={{
                transform: showMore ? `translateY(${-raiseAmount}px)` : 'translateY(0)',
            }}
            className="transition-transform duration-400 ease-out"
        >
            <style>{`
                .btn-tap-scale {
                    transition: transform 0.1s ease-out;
                }

                .btn-tap-scale:active {
                    transform: scale(0.88);
                }

                .expanded-grid-enter {
                    animation: fadeScale 0.25s ease-out forwards;
                }

                .expanded-grid-exit {
                    opacity: 0;
                    transform: scale(0.95);
                    pointer-events: none;
                }

                @keyframes fadeScale {
                    from {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
            `}</style>

            {/* MAIN BAR */}
            <div
                className="flex items-center justify-between px-6 pr-7 py-3 rounded-lg backdrop-blur-xl border-t border-white/10 bg-linear-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70 mb-0.5"
            >
                {mainAttributes.map((attribute) => {
                    const Icon = attribute.icon;
                    const disabled = isRestricted(attribute.label) || isPollRestricted(attribute.label);

                    return (
                        <button
                            key={attribute.label}
                            disabled={disabled || isPublishing}
                            onClick={() => handleClick(attribute)}
                            className="flex flex-col items-center text-white group cursor-pointer"
                        >
                            <div
                                className={`p-2 rounded-xl transition-all btn-tap-scale ${disabled ? "opacity-40 bg-white/10" : "bg-white/10 group-hover:bg-white/20"} `}
                            >
                                <Icon size={22} />
                            </div>
                            <span className="text-[10px] mt-1 opacity-90 hidden xs:inline">{attribute.label}</span>
                        </button>
                    );
                })}

                {/* SHOW MORE BUTTON */}
                <button
                    onClick={toggleShowMore}
                    className="flex flex-col items-center text-white cursor-pointer"
                    aria-label={showMore ? "Close more options" : "Show more options"}
                >
                    <div
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all btn-tap-scale"
                    >
                        {showMore ? <X size={22} /> : <Menu size={20} />}
                    </div>
                    <span className="text-[10px] mt-1 opacity-90">
                        {showMore ? "Close" : "More"}
                    </span>
                </button>
            </div>

            {/* EXPANDED GRID */}
            <div
                className={`
                    bg-linear-to-t from-[#0f0f0f]/85 via-[#0a0a0a]/80 to-[#0f0f0f]/70 backdrop-blur-xl 
                    border-t border-white/10 
                    rounded-lg px-4 py-3
                    transition-all duration-300
                    ${showMore
                        ? "expanded-grid-enter pointer-events-auto block mt-1"
                        : "expanded-grid-exit"
                    }
                `}
            >
                <div className="flex px-4 items-center justify-between">
                    {expandedAttributes.map((attribute) => {
                        const Icon = attribute.icon;

                        const disabled =
                            isRestricted(attribute.label) ||
                            isPollRestricted(attribute.label);

                        return (
                            <button
                                key={attribute.label}
                                disabled={disabled || isPublishing}
                                onClick={() => handleClick(attribute)}
                                className="flex flex-col items-center text-white cursor-pointer group"
                                title={attribute.label}
                            >
                                <div
                                    className={`
                                        p-2 rounded-xl btn-tap-scale
                                        ${disabled
                                            ? "opacity-40 bg-white/10"
                                            : "bg-white/10 group-hover:bg-white/20"
                                        }
                                    `}
                                >
                                    <Icon size={22} />
                                </div>
                                <span className="text-[10px] mt-1 opacity-90 line-clamp-1">
                                    {attribute.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* MODALS */}
            <ProductDialog
                isOpen={isProductModalOpen}
                onClose={setIsProductModalOpen}
                selectedProduct={selectedProduct}
                setSelectedProduct={setSelectedProduct}
            />

            <ImagePickerModal
                isOpen={isImageModalOpen}
                onClose={setIsImageModalOpen}
                imageFiles={imageFiles}
                setImageFiles={setImageFiles}
                videoFile={videoFile}
                setVideoFile={setVideoFile}
                imagePreviews={imagePreviews}
                setImagePreviews={setImagePreviews}
            />

            <PaletteModal
                palletModalOpen={palletModalOpen}
                setPalletModalOpen={setPalletModalOpen}
                selectedPalette={selectedPalette}
                setSelectedPalette={setSelectedPalette}
            />

            <PollModal
                pollModalOpen={pollModalOpen}
                setPollModalOpen={setPollModalOpen}
                contentPoll={contentPoll}
                setContentPoll={setContentPoll}
                choices={choices}
                setChoices={setChoices}
                handleChoiceChange={handleChoiceChange}
                removeChoiceField={removeChoiceField}
                addChoiceField={addChoiceField}
                pollQuestion={pollQuestion}
                setPollQuestion={setPollQuestion}
            />

            <LocationModal
                isOpen={locationModalOpen}
                onClose={() => setLocationModalOpen(false)}
                location={location}
                setLocation={setLocation}
                detectLocation={detectLocation}
                loadingLocation={loadingLocation}
            />

            <ResourcePackModal
                isOpen={resourcePackModalOpen}
                onClose={() => setResourcePackModalOpen(false)}
                userDetails={userDetails}
                remainingById={remainingById}
                setRemainingById={setRemainingById}
                activeTargeted={activeTargeted}
                setActiveTargeted={setActiveTargeted}
                activeVisibility={activeVisibility}
                setActiveVisibility={setActiveVisibility}
                onSave={setScheduledResourcePack}
            />

            <SchedulePackModal
                isOpen={schedulePackModalOpen}
                onClose={() => setSchedulePackModalOpen(false)}
                schedulerBeginTime={schedulerBeginTime}
                setSchedulerBeginTime={setSchedulerBeginTime}
            />

            <PricingModal
                isOpen={isPriceModalOpen}
                onClose={setPriceModalOpen}
                commissionType={commissionType}
                setCommissionType={setCommissionType}
                commissionAmount={commissionAmount}
                setCommissionAmount={setCommissionAmount}
                price={price}
                setPrice={setPrice}
                salePrice={salePrice}
                setSalePrice={setSalePrice}
            />

            <LinksModal
                isOpen={linksModalOpen}
                onClose={() => setLinksModalOpen(false)}
                links={links}
                handleLinkChange={handleLinkChange}
                addLinksField={addLinksField}
                removeLinksField={removeLinksField}
            />
        </div>
    );
});