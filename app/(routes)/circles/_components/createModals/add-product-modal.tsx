/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useSupabaseClient } from "@/lib/supabaseClient";
import {
    ShoppingBag,
    Check,
    X,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Package2,
    Info,
    Image as ImageIcon,
    Tag,
    Truck,
    Shield,
    Plus,
} from "lucide-react";
import { toast } from "sonner";
import {
    Dispatch,
    SetStateAction,
    useEffect,
    useState,
    useCallback,
    memo,
} from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { uploadAndCompressImage } from "@/lib/uploadAndCompressImage";

// ✅ Full Product type from schema
interface Product {
    id: string;
    clerkId: string;
    userId: string;
    type: string;
    name: string;
    description: string;
    brand: string;
    model?: string | null;
    condition: string;
    SEO: string[];
    category: string;
    subCategory: string;
    SKU?: string | null;
    barcode?: string | null;
    barcodeNumber?: string | null;
    qrCode?: string | null;
    colors: string[];
    sizes: string[];
    material?: string | null;
    dimensions?: string | null;
    technicalSpecifications: string[];
    specialFeatures: string[];
    compatibility: string[];
    images: string[];
    videoLink?: string | null;
    embedLink?: string | null;
    embedAffiliateLink?: string | null;
    manufacturingDate?: string | null;
    batchNumber?: string | null;
    expiryDate?: string | null;
    shippingWeight?: string | null;
    shippingMethod?: string | null;
    shippingCost?: string | null;
    deliveryTime?: string | null;
    returnPolicy?: string | null;
    accessMethod?: string | null;
    quantity: number;
    minimumOrder?: number | null;
    warranty?: string | null;
    certifications: string[];
    audienceDemographics: string[];
    ageRange?: string | null;
    published?: boolean | null;
    createdAt: Date;
    updatedAt: Date;
    originalStock?: number | null;
}

interface PageProps {
    onClose: Dispatch<SetStateAction<boolean>>;
    isOpen: boolean;
    setSelectedProduct: Dispatch<SetStateAction<{
        id: string;
        name: string;
        images?: string[];
    } | null>>;
    selectedProduct: {
        id: string;
        name: string;
        images?: string[] | undefined;
    } | null
}

// ✅ Form data structure
interface ProductFormData {
    // Step 1: Basic Info
    name: string;
    description: string;
    brand: string;
    model: string;
    type: string;
    category: string;
    subCategory: string;
    condition: string;

    // Step 2: Details & Specs
    colors: string[];
    sizes: string[];
    material: string;
    dimensions: string;
    technicalSpecifications: string[];
    specialFeatures: string[];
    compatibility: string[];
    SKU: string;
    barcode: string;

    // Step 3: Media
    images: File[];
    imagePreviews: string[];
    videoLink: string;

    // Step 4: Inventory & Shipping
    quantity: number;
    minimumOrder: number;
    shippingWeight: string;
    shippingMethod: string;
    shippingCost: string;
    deliveryTime: string;

    // Step 5: Additional Info
    warranty: string;
    returnPolicy: string;
    certifications: string[];
    SEO: string[];
}

// ✅ Step configuration
const steps = [
    { id: 1, title: "Basic Info", icon: Package2, description: "Name, brand, category" },
    { id: 2, title: "Details", icon: Info, description: "Specs, colors, sizes" },
    { id: 3, title: "Media", icon: ImageIcon, description: "Photos & videos" },
    { id: 4, title: "Inventory", icon: Truck, description: "Stock & shipping" },
    { id: 5, title: "Additional", icon: Shield, description: "Warranty & policies" },
];

// ✅ Categories (you can expand this)
const CATEGORIES = [
    "Electronics",
    "Fashion",
    "Home & Garden",
    "Sports",
    "Books",
    "Toys",
    "Food & Beverages",
    "Health & Beauty",
    "Automotive",
    "Other",
];

const SUBCATEGORIES: Record<string, string[]> = {
    Electronics: ["Phones", "Laptops", "Tablets", "Accessories", "Gaming"],
    Fashion: ["Men", "Women", "Kids", "Shoes", "Accessories"],
    "Home & Garden": ["Furniture", "Decor", "Kitchen", "Garden", "Tools"],
    Sports: ["Equipment", "Apparel", "Footwear", "Accessories"],
    Books: ["Fiction", "Non-Fiction", "Educational", "Comics"],
    Toys: ["Action Figures", "Dolls", "Games", "Puzzles"],
    "Food & Beverages": ["Snacks", "Drinks", "Fresh", "Packaged"],
    "Health & Beauty": ["Skincare", "Makeup", "Supplements", "Personal Care"],
    Automotive: ["Parts", "Accessories", "Tools", "Maintenance"],
    Other: ["Miscellaneous"],
};

const CONDITIONS = ["New", "Like New", "Used - Excellent", "Used - Good", "Used - Fair", "Refurbished"];
const PRODUCT_TYPES = ["Physical", "Digital", "Service", "Subscription"];

// ✅ Memoized Product Card
const ProductCard = memo(function ProductCard({
    product,
    isSelected,
    onSelect,
}: {
    product: Product;
    isSelected: boolean;
    onSelect: () => void;
}) {
    const firstImage =
        product.images && product.images.length > 0
            ? product.images[0]
            : "assets/og-image.png";
    const hasStock = product.quantity > 0;
    const stockLevel =
        product.quantity === 0
            ? "Out of Stock"
            : product.quantity < 10
                ? "Low Stock"
                : `${product.quantity} in stock`;

    return (
        <button
            onClick={onSelect}
            disabled={!hasStock}
            className={cn(
                "relative w-full rounded-xl overflow-hidden h-full",
                "border-2 transition-all duration-200 group cursor-pointer py-0!",
                "bg-neutral-900/50 dark:bg-neutral-900/50 backdrop-blur-sm",
                !hasStock && "opacity-60 cursor-not-allowed",
                hasStock && "hover:shadow-lg hover:shadow-neon-green/10 scale-hover",
                isSelected
                    ? "border-neon-green shadow-[0_0_20px_-4px_rgba(0,255,120,0.4)]"
                    : "border-neutral-600 dark:border-neutral-700 hover:border-neutral-700 dark:hover:border-neutral-600"
            )}
            style={{
                transformOrigin: "center",
            }}
        >
            <style>{`
                .scale-hover:hover {
                    transform: scale(1.02) translateY(-2px);
                }

                .scale-hover:active {
                    transform: scale(0.98);
                }
            `}</style>

            {/* Selected Indicator */}
            {isSelected && (
                <div
                    className="absolute top-2 right-2 z-10 h-6 w-6 rounded-full bg-neon-green flex items-center justify-center shadow-lg animate-scale-in"
                >
                    <Check className="h-4 w-4 text-black" strokeWidth={3} />
                </div>
            )}

            {/* Stock Badge */}
            <div className="absolute top-2 left-2 z-10 backdrop-blur">
                <span
                    className={cn(
                        "px-2 py-1 rounded-md text-[10px] font-semibold backdrop-blur-sm",
                        product.quantity === 0
                            ? "bg-red-500/80 text-white"
                            : product.quantity < 10
                                ? "bg-yellow-500/80 text-black"
                                : "bg-green-500/80 text-black"
                    )}
                >
                    {stockLevel}
                </span>
            </div>

            {/* Product Image */}
            <div className="relative aspect-square w-full overflow-hidden bg-neutral-800 dark:bg-neutral-800">
                <Image
                    src={firstImage}
                    alt={product.name}
                    fill
                    className={cn(
                        "object-cover transition-transform duration-300",
                        hasStock && "group-hover:scale-105"
                    )}
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-neutral-900/80 text-white/90 backdrop-blur-sm">
                        {product.category}
                    </span>
                </div>
            </div>

            {/* Product Info */}
            <div className="p-3 text-left space-y-1.5 bg-black/80">
                <div>
                    <p className="text-[10px] text-white/50 dark:text-white/50 font-medium uppercase tracking-wide">
                        {product.brand}
                    </p>
                    <h3 className="font-semibold text-white dark:text-white text-sm line-clamp-1">
                        {product.name}
                    </h3>
                </div>
                {product.description && (
                    <p className="text-xs text-white/60 dark:text-white/60 line-clamp-2">
                        {product.description}
                    </p>
                )}
                <div className="flex items-center gap-2 text-[10px] text-white/50 dark:text-white/50">
                    {product.condition && (
                        <span className="flex items-center gap-1">
                            <Tag className="h-3 w-3" />
                            {product.condition}
                        </span>
                    )}
                    {product.SKU && (
                        <span className="flex items-center gap-1">
                            <Package2 className="h-3 w-3" />
                            {product.SKU}
                        </span>
                    )}
                </div>
            </div>

            {/* Hover Effect */}
            <div
                className={cn(
                    "absolute inset-0 rounded-xl pointer-events-none transition-opacity",
                    "bg-linear-to-br from-neon-green/20 via-transparent to-transparent",
                    !hasStock
                        ? "opacity-0"
                        : isSelected
                            ? "opacity-30"
                            : "opacity-0 group-hover:opacity-20"
                )}
            />
        </button>
    );
});

export function ProductDialog({
    isOpen,
    onClose,
    selectedProduct,
    setSelectedProduct,
}: PageProps) {
    const [userProducts, setUserProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [isCreating, setIsCreating] = useState(false);

    // ✅ Form state
    const [formData, setFormData] = useState<ProductFormData>({
        name: "",
        description: "",
        brand: "",
        model: "",
        type: "Physical",
        category: "",
        subCategory: "",
        condition: "New",
        colors: [],
        sizes: [],
        material: "",
        dimensions: "",
        technicalSpecifications: [],
        specialFeatures: [],
        compatibility: [],
        SKU: "",
        barcode: "",
        images: [],
        imagePreviews: [],
        videoLink: "",
        quantity: 1,
        minimumOrder: 1,
        shippingWeight: "",
        shippingMethod: "",
        shippingCost: "",
        deliveryTime: "",
        warranty: "",
        returnPolicy: "",
        certifications: [],
        SEO: [],
    });

    const supabase = useSupabaseClient();

    // ✅ Fetch products
    useEffect(() => {
        if (!isOpen || hasFetched) return;

        setIsLoading(true);

        fetch("/api/users/me/basic-products")
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch products");
                return res.json();
            })
            .then((data: Product[]) => {
                setUserProducts(data);
                setHasFetched(true);
            })
            .catch((err) => {
                console.error("Failed to fetch products:", err);
                toast.error("Failed to load products");
            })
            .finally(() => setIsLoading(false));
    }, [isOpen, hasFetched]);

    // ✅ Handlers
    const handleSelectProduct = useCallback(
        (product: Product) => {
            setSelectedProduct((prev) =>
                prev?.id === product.id
                    ? null
                    : { id: product.id, name: product.name, images: product.images }
            );
        },
        [setSelectedProduct]
    );

    const handleAddProduct = useCallback(() => {
        if (!selectedProduct) return;
        onClose(false);
        toast.success(`${selectedProduct.name} added to content`);
    }, [selectedProduct, onClose]);

    const handleCancel = useCallback(() => {
        setShowCreateForm(false);
        setCurrentStep(1);
        onClose(false);
    }, [onClose]);

    const handleCreateNew = useCallback(() => {
        setShowCreateForm(true);
        setCurrentStep(1);
    }, []);

    const handleBackToList = useCallback(() => {
        setShowCreateForm(false);
        setCurrentStep(1);
    }, []);

    const nextStep = useCallback(() => {
        if (currentStep < steps.length) {
            setCurrentStep((prev) => prev + 1);
        }
    }, [currentStep]);

    const prevStep = useCallback(() => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
        }
    }, [currentStep]);

    const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const newFiles = files.slice(0, 5 - formData.images.length);
        const previews = newFiles.map((file) => URL.createObjectURL(file));

        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...newFiles],
            imagePreviews: [...prev.imagePreviews, ...previews],
        }));
    }, [formData.images.length]);

    const removeImage = useCallback((index: number) => {
        setFormData((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
            imagePreviews: prev.imagePreviews.filter((_, i) => i !== index),
        }));
    }, []);

    const addArrayItem = useCallback((field: keyof ProductFormData, value: string) => {
        if (!value.trim()) return;
        setFormData((prev) => ({
            ...prev,
            [field]: [...(prev[field] as string[]), value.trim()],
        }));
    }, []);

    const removeArrayItem = useCallback((field: keyof ProductFormData, index: number) => {
        setFormData((prev) => ({
            ...prev,
            [field]: (prev[field] as string[]).filter((_, i) => i !== index),
        }));
    }, []);

    const handleSubmit = useCallback(async () => {
        // Validation
        if (!formData.name.trim()) {
            toast.error("Product name is required");
            setCurrentStep(1);
            return;
        }

        if (!formData.description.trim()) {
            toast.error("Product description is required");
            setCurrentStep(1);
            return;
        }

        if (!formData.type.trim()) {
            toast.error("Product must have a type");
            setCurrentStep(1);
            return;
        }

        if (!formData.category) {
            toast.error("Category is required");
            setCurrentStep(1);
            return;
        }

        if (formData.images.length === 0) {
            toast.error("At least one image is required");
            setCurrentStep(3);
            return;
        }

        if (formData.quantity < 1) {
            toast.error("Product Quantity must be at least 1");
            setCurrentStep(4);
            return;
        }

        setIsCreating(true);

        try {

            const imageUrls = await Promise.all(
                formData.images.map((file) => uploadAndCompressImage(file, supabase))
            );

            const payload = {
                name: formData.name,
                description: formData.description,
                brand: formData.brand,
                model: formData.model || null,
                type: formData.type,
                category: formData.category,
                subCategory: formData.subCategory,
                condition: formData.condition,
                colors: formData.colors,
                sizes: formData.sizes,
                material: formData.material || null,
                dimensions: formData.dimensions || null,
                technicalSpecifications: formData.technicalSpecifications,
                specialFeatures: formData.specialFeatures,
                compatibility: formData.compatibility,
                SKU: formData.SKU || null,
                barcode: formData.barcode || null,
                images: imageUrls,
                videoLink: formData.videoLink || null,
                quantity: formData.quantity,
                originalStock: formData.quantity,
                minimumOrder: formData.minimumOrder || null,
                shippingWeight: formData.shippingWeight || null,
                shippingMethod: formData.shippingMethod || null,
                shippingCost: formData.shippingCost || null,
                deliveryTime: formData.deliveryTime || null,
                warranty: formData.warranty || null,
                returnPolicy: formData.returnPolicy || null,
                certifications: formData.certifications,
                SEO: formData.SEO,
                published: true,
            };

            const res = await fetch("/api/create-product", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.status === 403) {
                const errorData = await res.json();
                toast.error(
                    errorData.message || `Trust Score Too Low: ${errorData.trustScore}/${errorData.required} needed`,
                    { duration: 5000 }
                );
                return;
            }

            if (!res.ok) throw new Error("Failed to create product");

            const response = await res.json();

            console.log("API Response:", response);
            const newProduct = response.product;

            toast.success("Product created successfully!");
            setSelectedProduct(newProduct);
            setUserProducts((prev) => [newProduct, ...prev]);
            setHasFetched(false);

            setShowCreateForm(false);
            setCurrentStep(1);
        } catch (err: any) {
            console.error("Failed to create product:", err);

            // ✅ Handle trust score error
            if (err?.response?.status === 403) {
                const errorData = await err.response.json();
                toast.error(
                    errorData.message || `Trust Score Too Low:  ${errorData.trustScore}/${errorData.required} needed`,
                    { duration: 5000 }
                );
            } else {
                toast.error("Failed to create product.  Please try again.");
            }
        } finally {
            setIsCreating(false);
        }
    }, [formData, setSelectedProduct]);

    const hasProducts = userProducts.length > 0;

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen}
            onOpenChange={(open) => {
                // ✅ Prevent closing while creating
                if (!open && isCreating) {
                    toast.info("Please wait while we create your product...");
                    return;
                }
                onClose(open);
            }}
        >
            <style>{`
                @keyframes fadeScaleIn {
                    from {
                        opacity: 0;
                        transform: scale(0);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(var(--slide-dir, -20px));
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                .animate-scale-in {
                    animation: fadeScaleIn 0.25s ease-out forwards;
                }

                .slide-in-left {
                    animation: slideIn 0.2s ease-out forwards;
                    --slide-dir: -20px;
                }

                .slide-in-right {
                    animation: slideIn 0.2s ease-out forwards;
                    --slide-dir: 20px;
                }

                .slide-out-left {
                    animation: slideIn 0.2s ease-out reverse;
                    --slide-dir: -20px;
                }

                .slide-out-right {
                    animation: slideIn 0.2s ease-out reverse;
                    --slide-dir: 20px;
                }

                .grid-item-fade {
                    animation: fadeSlideItem 0.3s ease-out forwards;
                    opacity: 0;
                }

                @keyframes fadeSlideItem {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            <DialogContent className="bg-linear-to-b from-white via-gray-50 to-gray-100 dark:from-[#0f0f0f] dark:via-[#0a0a0a] dark:to-[#0f0f0f] border border-gray-200 dark:border-neutral-800 text-black dark:text-white shadow-2xl rounded-2xl p-0 w-[90%] max-w-[calc(100%-1.3rem)] xs:max-w-xl sm:max-w-2xl max-h-[85vh] flex flex-col"

            >
                {/* ✅ Header */}
                <DialogHeader className="p-5 pb-4 border-b border-gray-200 dark:border-neutral-800 shrink-0 bg-white/50 dark:bg-black/20">
                    <div className="flex justify-between items-center">
                        <DialogTitle className="text-xl font-bold font-inter flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-green-500/10 dark:bg-neon-green/10 flex items-center justify-center">
                                <ShoppingBag className="h-5 w-5 text-green-600 dark:text-neon-green" />
                            </div>
                            {showCreateForm ? "Create New Product" : "Add Product"}
                        </DialogTitle>

                        <DialogClose
                            disabled={isCreating}
                            className={cn(
                                "rounded-lg p-1.5 transition-colors",
                                isCreating
                                    ? "cursor-not-allowed opacity-50"
                                    : "cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800"
                            )}
                        >
                            <X className="h-5 w-5 text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white" />
                        </DialogClose>
                    </div>

                    {!showCreateForm && (
                        <p className="text-sm text-gray-600 dark:text-white/60 mt-2">
                            Select a product or create a new one
                        </p>
                    )}

                    {/* Step Indicator */}
                    {showCreateForm && (
                        <div className="mt-4 flex items-center justify-between">
                            {steps.map((step, index) => (
                                <div key={step.id} className="flex items-center">
                                    <div
                                        className={cn(
                                            "flex flex-col items-center transition-opacity duration-300",
                                            currentStep >= step.id ? "opacity-100" : "opacity-40"
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300",
                                                currentStep === step.id
                                                    ? "bg-green-500 dark:bg-neon-green text-white dark:text-black scale-110"
                                                    : currentStep > step.id
                                                        ? "bg-green-500/20 dark:bg-neon-green/20 text-green-600 dark:text-neon-green"
                                                        : "bg-gray-200 dark:bg-neutral-800 text-gray-500 dark:text-white/40"
                                            )}
                                        >
                                            {currentStep > step.id ? (
                                                <Check className="h-4 w-4" />
                                            ) : (
                                                step.id
                                            )}
                                        </div>
                                        <span className="text-[10px] mt-1 text-center hidden sm:block text-gray-600 dark:text-white/60">
                                            {step.title}
                                        </span>
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div
                                            className={cn(
                                                "h-0.5 w-8 mx-1 transition-all duration-500",
                                                currentStep > step.id
                                                    ? "bg-green-500 dark:bg-neon-green"
                                                    : "bg-gray-200 dark:bg-neutral-800"
                                            )}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </DialogHeader>

                {/* ✅ Loading Overlay */}
                {isCreating && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center rounded-2xl animate-fade-in">
                        <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 shadow-2xl flex flex-col items-center space-y-3 animate-scale-in">
                            <Loader2 className="h-10 w-10 animate-spin text-green-600 dark:text-neon-green" />
                            <div className="text-center">
                                <p className="font-semibold text-gray-900 dark:text-white">Creating Product...</p>
                                <p className="text-sm text-gray-600 dark:text-white/60 mt-1">
                                    Please don&apos;t close this window
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* ✅ Content Area */}
                <div className="flex-1 overflow-y-auto scrollbar-thin p-5 min-h-0 bg-white/30 dark:bg-transparent">
                    {!showCreateForm ? (
                        /* Product Selection View */
                        <div className="slide-in-left">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-16 space-y-3">
                                    <Loader2 className="h-10 w-10 animate-spin text-green-600 dark:text-neon-green" />
                                    <p className="text-sm text-gray-600 dark:text-white/60">
                                        Loading your products...
                                    </p>
                                </div>
                            ) : hasProducts ? (
                                <div className="grid grid-cols-1 500:grid-cols-2 sm:grid-cols-3 gap-3 auto-rows-fr">
                                    {userProducts.map((product, index) => (
                                        <div
                                            key={product.id}
                                            className="grid-item-fade"
                                            style={{
                                                animationDelay: `${index * 50}ms`,
                                            }}
                                        >
                                            <ProductCard
                                                product={product}
                                                isSelected={selectedProduct?.id === product.id}
                                                onSelect={() => handleSelectProduct(product)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-16 px-6 rounded-2xl bg-gray-50 dark:bg-neutral-900/50 border border-gray-200 dark:border-neutral-800 backdrop-blur-xl flex flex-col items-center text-center">
                                    <div className="h-16 w-16 rounded-2xl bg-gray-200 dark:bg-neutral-800/80 flex items-center justify-center shadow-lg mb-4">
                                        <ShoppingBag className="h-8 w-8 text-green-600 dark:text-neon-green" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        No Products Available
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-white/60 mb-6 max-w-sm">
                                        Create your first product to start showcasing it in your content
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Create Product Form */
                        <div className="slide-in-right">
                            {/* Step 1: Basic Info */}
                            {currentStep === 1 && (
                                <div className="space-y-4">
                                    {/* NAME */}
                                    <div>
                                        <Label htmlFor="name" className="text-gray-700 dark:text-white/80">
                                            Product Name *
                                        </Label>
                                        <Input
                                            id="name"
                                            placeholder="e.g., iPhone 15 Pro Max"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, name: e.target.value }))
                                            }
                                            className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                        />
                                    </div>

                                    {/* DESCRIPTION */}
                                    <div>
                                        <Label htmlFor="description" className="text-gray-700 dark:text-white/80">
                                            Description *
                                        </Label>
                                        <Textarea
                                            id="description"
                                            placeholder="Describe your product..."
                                            value={formData.description}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            rows={4}
                                            className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white scrollbar-thin"
                                        />
                                    </div>

                                    {/* BRAND AND MODEL */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="brand" className="text-gray-700 dark:text-white/80">
                                                Brand *
                                            </Label>
                                            <Input
                                                id="brand"
                                                placeholder="e.g., Apple"
                                                value={formData.brand}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, brand: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="model" className="text-gray-700 dark:text-white/80">
                                                Model
                                            </Label>
                                            <Input
                                                id="model"
                                                placeholder="e. g., A2894"
                                                value={formData.model}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, model: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    {/* TYPE AND CONDITION */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="type" className="text-gray-700 dark:text-white/80">
                                                Product Type *
                                            </Label>
                                            <Select
                                                value={formData.type}
                                                onValueChange={(value) =>
                                                    setFormData((prev) => ({ ...prev, type: value }))
                                                }
                                            >
                                                <SelectTrigger className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-800">
                                                    {PRODUCT_TYPES.map((type) => (
                                                        <SelectItem
                                                            key={type}
                                                            value={type}
                                                            className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800"
                                                        >
                                                            {type}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label htmlFor="condition" className="text-gray-700 dark:text-white/80">
                                                Condition *
                                            </Label>
                                            <Select
                                                value={formData.condition}
                                                onValueChange={(value) =>
                                                    setFormData((prev) => ({ ...prev, condition: value }))
                                                }
                                            >
                                                <SelectTrigger className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-800">
                                                    {CONDITIONS.map((condition) => (
                                                        <SelectItem
                                                            key={condition}
                                                            value={condition}
                                                            className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800"
                                                        >
                                                            {condition}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* CATEGORY AND SUB CATEGORY */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="category" className="text-gray-700 dark:text-white/80">
                                                Category *
                                            </Label>
                                            <Select
                                                value={formData.category}
                                                onValueChange={(value) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        category: value,
                                                        subCategory: "",
                                                    }))
                                                }
                                            >
                                                <SelectTrigger className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white w-full">
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-800">
                                                    {CATEGORIES.map((category) => (
                                                        <SelectItem
                                                            key={category}
                                                            value={category}
                                                            className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800"
                                                        >
                                                            {category}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label htmlFor="subCategory" className="text-gray-700 dark:text-white/80">
                                                Sub-Category
                                            </Label>
                                            <Select
                                                value={formData.subCategory}
                                                onValueChange={(value) =>
                                                    setFormData((prev) => ({ ...prev, subCategory: value }))
                                                }
                                                disabled={!formData.category}
                                            >
                                                <SelectTrigger className="w-full mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white disabled:opacity-50">
                                                    <SelectValue placeholder="Select sub-category" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-800">
                                                    {formData.category &&
                                                        SUBCATEGORIES[formData.category]?.map((sub) => (
                                                            <SelectItem
                                                                key={sub}
                                                                value={sub}
                                                                className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800"
                                                            >
                                                                {sub}
                                                            </SelectItem>
                                                        ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Details & Specs */}
                            {currentStep === 2 && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="material" className="text-gray-700 dark:text-white/80">
                                                Material
                                            </Label>
                                            <Input
                                                id="material"
                                                placeholder="e.g., Aluminum, Cotton"
                                                value={formData.material}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, material: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="dimensions" className="text-gray-700 dark:text-white/80">
                                                Dimensions
                                            </Label>
                                            <Input
                                                id="dimensions"
                                                placeholder="e.g., 10x5x2 cm"
                                                value={formData.dimensions}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, dimensions: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="SKU" className="text-gray-700 dark:text-white/80">
                                                SKU
                                            </Label>
                                            <Input
                                                id="SKU"
                                                placeholder="e.g., PROD-12345"
                                                value={formData.SKU}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, SKU: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="barcode" className="text-gray-700 dark:text-white/80">
                                                Barcode
                                            </Label>
                                            <Input
                                                id="barcode"
                                                placeholder="e.g., 1234567890123"
                                                value={formData.barcode}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({ ...prev, barcode: e.target.value }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    {/* Colors */}
                                    <div>
                                        <Label className="text-gray-700 dark:text-white/80">Colors</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Input
                                                placeholder="Add color"
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        addArrayItem("colors", e.currentTarget.value);
                                                        e.currentTarget.value = "";
                                                    }
                                                }}
                                                className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {formData.colors.map((color, index) => (
                                                <span
                                                    key={index}
                                                    className="px-2 py-1 bg-gray-200 dark:bg-neutral-800 text-gray-900 dark:text-white rounded-md text-sm flex items-center gap-1"
                                                >
                                                    {color}
                                                    <X
                                                        className="h-3 w-3 cursor-pointer hover:text-red-500"
                                                        onClick={() => removeArrayItem("colors", index)}
                                                    />
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Sizes */}
                                    <div>
                                        <Label className="text-gray-700 dark:text-white/80">Sizes</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Input
                                                placeholder="Add size (press Enter)"
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        addArrayItem("sizes", e.currentTarget.value);
                                                        e.currentTarget.value = "";
                                                    }
                                                }}
                                                className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {formData.sizes.map((size, index) => (
                                                <span
                                                    key={index}
                                                    className="px-2 py-1 bg-gray-200 dark:bg-neutral-800 text-gray-900 dark:text-white rounded-md text-sm flex items-center gap-1"
                                                >
                                                    {size}
                                                    <X
                                                        className="h-3 w-3 cursor-pointer hover:text-red-500"
                                                        onClick={() => removeArrayItem("sizes", index)}
                                                    />
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Media */}
                            {currentStep === 3 && (
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-gray-700 dark:text-white/80">
                                            Product Images * (Max 5)
                                        </Label>
                                        <div className="mt-2">
                                            <label
                                                htmlFor="images"
                                                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-neutral-700 rounded-lg cursor-pointer bg-gray-50 dark:bg-neutral-900/50 hover:bg-gray-100 dark:hover:bg-neutral-800/50 transition-colors"
                                            >
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <ImageIcon className="h-8 w-8 text-gray-400 dark:text-white/40 mb-2" />
                                                    <p className="text-sm text-gray-600 dark:text-white/60">
                                                        Click to upload images
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-white/40 mt-1">
                                                        PNG, JPG up to 10MB
                                                    </p>
                                                </div>
                                                <input
                                                    id="images"
                                                    type="file"
                                                    multiple
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    className="hidden"
                                                    disabled={formData.images.length >= 5}
                                                />
                                            </label>
                                        </div>

                                        {/* Image Previews */}
                                        {formData.imagePreviews.length > 0 && (
                                            <div className="grid grid-cols-3 gap-2 mt-3">
                                                {formData.imagePreviews.map((preview, index) => (
                                                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-300 dark:border-neutral-700">
                                                        <Image src={preview} alt={`Preview ${index + 1}`} fill className="object-cover" />
                                                        <button
                                                            onClick={() => removeImage(index)}
                                                            className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors"
                                                        >
                                                            <X className="h-4 w-4 text-white" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="videoLink" className="text-gray-700 dark:text-white/80">
                                            Video Link (Optional)
                                        </Label>
                                        <Input
                                            id="videoLink"
                                            placeholder="https://youtube.com/..."
                                            value={formData.videoLink}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, videoLink: e.target.value }))
                                            }
                                            className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Inventory & Shipping */}
                            {currentStep === 4 && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="quantity" className="text-gray-700 dark:text-white/80">
                                                Quantity *
                                            </Label>
                                            <Input
                                                id="quantity"
                                                type="number"
                                                min="1"
                                                value={formData.quantity}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        quantity: parseInt(e.target.value) || 1,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="minimumOrder" className="text-gray-700 dark:text-white/80">
                                                Minimum Order
                                            </Label>
                                            <Input
                                                id="minimumOrder"
                                                type="number"
                                                min="1"
                                                value={formData.minimumOrder}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        minimumOrder: parseInt(e.target.value) || 1,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="shippingWeight" className="text-gray-700 dark:text-white/80">
                                                Shipping Weight
                                            </Label>
                                            <Input
                                                id="shippingWeight"
                                                placeholder="e.g., 500g"
                                                value={formData.shippingWeight}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        shippingWeight: e.target.value,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="shippingCost" className="text-gray-700 dark:text-white/80">
                                                Shipping Cost
                                            </Label>
                                            <Input
                                                id="shippingCost"
                                                placeholder="e.g., NGN5.00"
                                                value={formData.shippingCost}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        shippingCost: e.target.value,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="shippingMethod" className="text-gray-700 dark:text-white/80">
                                                Shipping Method
                                            </Label>
                                            <Input
                                                id="shippingMethod"
                                                placeholder="e.g., Standard, Express"
                                                value={formData.shippingMethod}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        shippingMethod: e.target.value,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="deliveryTime" className="text-gray-700 dark:text-white/80">
                                                Delivery Time
                                            </Label>
                                            <Input
                                                id="deliveryTime"
                                                placeholder="e.g., 3-5 business days"
                                                value={formData.deliveryTime}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        deliveryTime: e.target.value,
                                                    }))
                                                }
                                                className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 5: Additional Info */}
                            {currentStep === 5 && (
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="warranty" className="text-gray-700 dark:text-white/80">
                                            Warranty
                                        </Label>
                                        <Input
                                            id="warranty"
                                            placeholder="e.g., 1 year manufacturer warranty"
                                            value={formData.warranty}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, warranty: e.target.value }))
                                            }
                                            className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="returnPolicy" className="text-gray-700 dark:text-white/80">
                                            Return Policy
                                        </Label>
                                        <Textarea
                                            id="returnPolicy"
                                            placeholder="Describe your return policy..."
                                            value={formData.returnPolicy}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    returnPolicy: e.target.value,
                                                }))
                                            }
                                            rows={3}
                                            className="mt-1 bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white scrollbar-thin"
                                        />
                                    </div>

                                    {/* SEO Keywords */}
                                    <div>
                                        <Label className="text-gray-700 dark:text-white/80">SEO Keywords</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Input
                                                placeholder="Add keyword (press Enter)"
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        addArrayItem("SEO", e.currentTarget.value);
                                                        e.currentTarget.value = "";
                                                    }
                                                }}
                                                className="bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {formData.SEO.map((keyword, index) => (
                                                <span
                                                    key={index}
                                                    className="px-2 py-1 bg-gray-200 dark:bg-neutral-800 text-gray-900 dark:text-white rounded-md text-sm flex items-center gap-1"
                                                >
                                                    {keyword}
                                                    <X
                                                        className="h-3 w-3 cursor-pointer hover:text-red-500"
                                                        onClick={() => removeArrayItem("SEO", index)}
                                                    />
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ✅ Footer */}
                <div className="p-5 pt-4 border-t border-gray-200 dark:border-neutral-800 shrink-0 bg-white/50 dark:bg-black/20">
                    {!showCreateForm ? (
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={handleCreateNew}
                                disabled={isCreating}
                                className="flex-1 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 h-11"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create New
                            </Button>

                            <Button
                                disabled={!selectedProduct || isLoading || isCreating}
                                onClick={handleAddProduct}
                                className={cn(
                                    "flex-1 h-11 font-semibold transition-all",
                                    selectedProduct
                                        ? "bg-green-600 dark:bg-neon-green text-white dark:text-black hover:bg-green-700 dark:hover:bg-neon-green/90 shadow-lg"
                                        : "bg-gray-300 dark:bg-neutral-800 text-gray-500 dark:text-white/40 cursor-not-allowed"
                                )}
                            >
                                <Check className="h-4 w-4 mr-2" />
                                Add Product
                            </Button>
                        </div>
                    ) : (
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                disabled={isCreating}
                                onClick={currentStep === 1 ? handleBackToList : prevStep}
                                className="border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 h-11"
                            >
                                <ChevronLeft className="h-4 w-4 mr-2" />
                                {currentStep === 1 ? "Back to List" : "Previous"}
                            </Button>

                            {currentStep < steps.length ? (
                                <Button
                                    onClick={nextStep}
                                    className="flex-1 bg-green-600 dark:bg-neon-green text-white dark:text-black hover:bg-green-700 dark:hover:bg-neon-green/90 h-11 font-semibold"
                                    disabled={isCreating}
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4 ml-2" />
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleSubmit}
                                    disabled={isCreating}
                                    className="flex-1 bg-green-600 dark:bg-neon-green text-white dark:text-black hover:bg-green-700 dark:hover:bg-neon-green/90 h-11 font-semibold disabled:opacity-50"
                                >
                                    {isCreating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4 mr-2" />
                                            Create Product
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}