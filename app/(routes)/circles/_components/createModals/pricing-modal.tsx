"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, DollarSign, Tag, TrendingUp, Percent, Coins } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Dispatch, SetStateAction } from "react";

interface PricingModalProps {
    isOpen: boolean;
    onClose: (open: boolean) => void;
    commissionType: 'Fixed' | 'Percentage' | '';
    setCommissionType: Dispatch<SetStateAction<'Fixed' | 'Percentage' | ''>>;
    commissionAmount: number | '';
    setCommissionAmount: Dispatch<SetStateAction<number | ''>>;
    price: number | '';
    setPrice: Dispatch<SetStateAction<number | ''>>;
    salePrice: number | '';
    setSalePrice: Dispatch<SetStateAction<number | ''>>;
}

export const PricingModal = ({
    isOpen,
    onClose,
    commissionType,
    setCommissionType,
    commissionAmount,
    setCommissionAmount,
    price,
    setPrice,
    salePrice,
    setSalePrice,
}: PricingModalProps) => {

    const basePrice = typeof price === "number" ? price : 0;
    const commissionVal = typeof commissionAmount === "number" ? commissionAmount : 0;
    const salePriceNum = typeof salePrice === "number" && salePrice > 0 ? salePrice : 0;

    // Use sale price for commission calculation if available
    const priceForCommission = salePriceNum > 0 ? salePriceNum : basePrice;

    let totalPrice = priceForCommission;
    let commissionEarnings = 0;

    if (commissionType === "Fixed") {
        commissionEarnings = commissionVal;
        totalPrice = priceForCommission + commissionVal;
    } else if (commissionType === "Percentage") {
        commissionEarnings = (commissionVal / 100) * priceForCommission;
        totalPrice = priceForCommission + commissionEarnings;
    }

    const marketBlackFee = Math.round(totalPrice * 0.015) + 150

    const finalPrice = marketBlackFee + totalPrice
    const discount = salePriceNum > 0 ? ((basePrice - salePriceNum) / basePrice) * 100 : 0;

    const handleDone = () => {
        if (Number(price) < 1) {
            toast.error("Please enter a valid price");
            return;
        }

        if (commissionType && commissionAmount !== "") {
            if (commissionType === "Fixed") {
                if (commissionAmount < 0 || commissionAmount > (price || 0)) {
                    toast.error("Fixed commission must be between 0 and the price");
                    return;
                }
            } else if (commissionType === "Percentage") {
                if (commissionAmount < 0 || commissionAmount > 75) {
                    toast.error("Percentage commission cannot exceed 75%");
                    return;
                }
            }
        }

        if (salePrice !== "" && Number(salePrice) >= Number(price)) {
            toast.error("Sale price must be less than the main price");
            return;
        }

        toast.success("Pricing configured successfully!");
        onClose(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <style>{`
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        max-height: 0;
                    }
                    to {
                        opacity: 1;
                        max-height: 500px;
                    }
                }

                @keyframes slideUp {
                    from {
                        opacity: 1;
                        max-height: 500px;
                    }
                    to {
                        opacity: 0;
                        max-height: 0;
                    }
                }

                @keyframes fadeSlideUp {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .commission-input {
                    animation: slideDown 0.3s ease-out forwards;
                }

                .price-breakdown {
                    animation: fadeSlideUp 0.3s ease-out forwards;
                }

                .commission-btn {
                    transition: all 0.2s ease-out;
                }

                .commission-btn:hover:not(:disabled) {
                    transform: scale(1.02);
                }

                .commission-btn:active:not(:disabled) {
                    transform: scale(0.98);
                }
            `}</style>

            <DialogContent className="bg-gradient-to-b from-[#0f0f0f] via-[#0a0a0a] to-[#0f0f0f] border border-neutral-800 text-white shadow-2xl rounded-2xl p-0 max-w-[calc(100%-1.3rem)] xs:max-w-[calc(100%-2rem)] sm:max-w-lg max-h-[85vh] flex flex-col">

                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b border-neutral-800 shrink-0">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                                <DollarSign className="h-5 w-5 text-green-400" />
                            </div>
                            <DialogTitle className="text-xl font-bold">
                                Pricing & Commission
                            </DialogTitle>
                        </div>

                        <DialogClose className="cursor-pointer hover:bg-neutral-800 rounded-lg p-1.5 transition-colors">
                            <X className="h-5 w-5 text-white/70 hover:text-white" />
                        </DialogClose>
                    </div>
                    <p className="text-sm text-white/60 mt-2">
                        Set your pricing model and commission structure
                    </p>
                </DialogHeader>

                {/* Content */}
                <div className="flex-1 overflow-y-auto scrollbar-thin p-5! pr-4 space-y-5 min-h-0">

                    {/* Base Price */}
                    <div className="space-y-2">
                        <label className="text-sm text-white/80 font-medium flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Base Price (₦)
                            </span>
                            {price !== "" && (
                                <span className="text-green-400 font-bold text-base">
                                    ₦{price.toLocaleString()}
                                </span>
                            )}
                        </label>
                        <Input
                            type="number"
                            min={0}
                            defaultValue={price}
                            onChange={(e) => {
                                const value = e.target.value ? Number(e.target.value) : '';
                                setTimeout(() => setPrice(value), 0);
                            }}
                            placeholder="Enter base price"
                            className="bg-neutral-900 border-neutral-700 text-white h-12 text-lg"
                        />
                    </div>

                    {/* Sale Price */}
                    <div className="space-y-2">
                        <label className="text-sm text-white/80 font-medium flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4" />
                                Sale Price (Optional)
                            </span>
                            {salePrice !== "" && (
                                <span className="text-orange-400 font-bold text-base">
                                    ₦{salePrice.toLocaleString()}
                                </span>
                            )}
                        </label>
                        <Input
                            type="number"
                            min={0}
                            defaultValue={salePrice}
                            onChange={(e) => {
                                const value = e.target.value ? Number(e.target.value) : '';
                                setTimeout(() => setSalePrice(value), 0);
                            }}
                            placeholder="Enter discounted price"
                            className="bg-neutral-900 border-neutral-700 text-white h-12 text-lg"
                        />
                        {salePrice !== "" && basePrice > 0 && discount > 0 && (
                            <p className="text-xs text-orange-400 flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                {discount.toFixed(0)}% discount applied
                            </p>
                        )}
                    </div>

                    {/* Commission Type */}
                    <div className="space-y-2">
                        <label className="text-sm text-white/80 font-medium flex items-center gap-2">
                            <Coins className="h-4 w-4" />
                            Commission Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { type: "Fixed" as const, icon: DollarSign, label: "Fixed Amount" },
                                { type: "Percentage" as const, icon: Percent, label: "Percentage" }
                            ].map(({ type, icon: Icon, label }) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setCommissionType(type)}
                                    className={cn(
                                        "commission-btn p-4 rounded-lg border transition-all duration-200",
                                        "flex flex-col items-center gap-2",
                                        commissionType === type
                                            ? "bg-green-600 border-green-500 text-white shadow-lg shadow-green-500/20"
                                            : "bg-neutral-900 border-neutral-700 text-white/70 hover:bg-neutral-800 hover:border-neutral-600"
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                    <span className="text-sm font-medium">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Commission Amount */}
                    {commissionType && (
                        <div
                            className="commission-input space-y-2"
                        >
                            <label className="text-sm text-white/80 font-medium flex items-center justify-between">
                                <span>
                                    {commissionType === "Fixed" ? "Commission Amount (₦)" : "Commission Rate (%)"}
                                </span>
                                {commissionAmount !== "" && (
                                    <span className="text-blue-400 font-bold text-base">
                                        {commissionType === "Fixed"
                                            ? `₦${commissionAmount.toLocaleString()}`
                                            : `${commissionAmount}%`}
                                    </span>
                                )}
                            </label>
                            <Input
                                key={commissionType}
                                type="number"
                                min={0}
                                max={commissionType === "Percentage" ? 75 : undefined}
                                defaultValue={commissionAmount}
                                onChange={(e) => {
                                    const value = e.target.value ? Number(e.target.value) : '';
                                    setTimeout(() => setCommissionAmount(value), 0);
                                }}
                                placeholder={commissionType === "Fixed" ? "Enter amount" : "Enter percentage"}
                                className="bg-neutral-900 border-neutral-700 text-white h-12 text-lg"
                            />
                            {commissionType === "Percentage" && commissionAmount !== "" && (
                                <p className="text-xs text-white/50">
                                    Max 75% allowed
                                </p>
                            )}
                        </div>
                    )}

                    {/* Price Breakdown */}
                    {price !== "" && basePrice > 0 && (
                        <div
                            className="price-breakdown p-4 rounded-lg bg-gradient-to-br from-neutral-900 to-neutral-800 border border-neutral-700 space-y-4"
                        >
                            <h3 className="font-semibold text-white/90 text-sm flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-green-400" />
                                Price Breakdown
                            </h3>
                            <div className="space-y-1.5 text-sm">
                                <div className={cn("flex justify-between ", salePriceNum > 0 ? "text-yellow-600 " : "text-white/70")}>
                                    <span className={cn(salePriceNum > 0 && "")}>{salePriceNum > 0 ? "Sale" : "Base"} Price: </span>
                                    <span>₦{(priceForCommission).toLocaleString()}</span>
                                </div>
                                {commissionType && commissionAmount !== "" && (
                                    <div className="flex justify-between text-blue-400">
                                        <span>Reseller Fixed Earnings:</span>
                                        <span>+₦{commissionEarnings.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-white/800">
                                    <span>MarketBlack Fee:</span>
                                    <span className="text-white/800">₦{marketBlackFee.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-green-400 font-bold pt-1 border-t border-neutral-700">
                                    <span>Customer Pays:</span>
                                    <span>₦{finalPrice.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 pt-4 border-t border-neutral-800 shrink-0">
                    <div className="flex gap-3">
                        <Button
                            variant="ghost"
                            onClick={() => onClose(false)}
                            className="flex-1 text-white/70 hover:text-white hover:bg-neutral-800 transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDone}
                            disabled={!price || Number(price) < 1}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <DollarSign className="h-4 w-4 mr-2" />
                            Save Pricing
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};