import { BiCartAdd } from "react-icons/bi";
import { BsClipboardData, BsPalette } from "react-icons/bs";
import { FiMessageSquare } from "react-icons/fi";
import { GrSchedule, GrLocation } from "react-icons/gr";
import { GoFileMedia } from "react-icons/go";
import {
  LuClipboardPenLine,
  LuLayoutDashboard,
  LuPackagePlus,
} from "react-icons/lu";
import {
  MdOutlineProductionQuantityLimits,
  MdContentPaste,
} from "react-icons/md";
import {
  RiCalendarScheduleLine,
  RiBarChartHorizontalLine,
} from "react-icons/ri";
import { TbBrandCashapp } from "react-icons/tb";
import { AiOutlineProduct } from "react-icons/ai";
import { BiSupport } from "react-icons/bi";
import { SiOnlyoffice } from "react-icons/si";
import { SlFeed } from "react-icons/sl";
import {
  Edit,
  Eye,
  Home,
  Lock,
  Plus,
  Users,
  ShoppingBag,
  Share2,
  TrendingUp,
  Shield,
  Zap,
} from "lucide-react";
import { z } from "zod";
import { FaNairaSign } from "react-icons/fa6";
import { GiCrystalGrowth, GiHomeGarage } from "react-icons/gi";
import { FaLink } from "react-icons/fa";
import { PiNetworkDuotone } from "react-icons/pi";
import { BsTwitterX } from "react-icons/bs";
import { FiInstagram } from "react-icons/fi";
import { IoLogoTiktok } from "react-icons/io5";
import { FaFacebook } from "react-icons/fa";
import { Interaction } from "@/types/mbSchema";
import { UserCollections } from "@/components/custom-ui/wrappers/navbar-wrapper";

export const GUEST_COLLECTIONS: UserCollections = {
  packs: [],
  bundles: [],
};

export const dashLinks = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LuLayoutDashboard,
  },
  {
    label: "My Products",
    href: "/dashboard/my-products",
    icon: MdOutlineProductionQuantityLimits,
  },
  {
    label: "Messages",
    href: "/dashboard/messages",
    icon: FiMessageSquare,
  },
  {
    label: "My Content",
    href: "/dashboard/my-content",
    icon: MdContentPaste,
  },
  {
    label: "My Earnings",
    href: "/dashboard/my-earnings",
    icon: TbBrandCashapp,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: RiBarChartHorizontalLine,
  },
  {
    label: "Scheduler",
    href: "/dashboard/scheduler",
    icon: GrSchedule,
  },
  {
    label: "Back to MarketBlack",
    href: "/",
    icon: GiHomeGarage,
  },
];

export const languages = [
  {
    label: "English",
    value: "en",
  },
  {
    label: "Spanish",
    value: "es",
  },
  {
    label: "French",
    value: "fr",
  },
];

export const createContentAttributes = [
  {
    label: "Add Product",
    icon: BiCartAdd,
  },
  {
    label: "Add Media",
    icon: GoFileMedia,
  },
  {
    label: "Palette",
    icon: BsPalette,
  },
  {
    label: "Poll",
    icon: RiBarChartHorizontalLine,
  },
  {
    label: "Location",
    icon: GrLocation,
  },
  {
    label: "Resource Pack",
    icon: LuPackagePlus,
  },
  {
    label: "Scheduler",
    icon: RiCalendarScheduleLine,
  },
  {
    label: "Pricing",
    icon: FaNairaSign,
  },
  {
    label: "Links",
    icon: FaLink,
  },
];

export const createContentCTA = [
  {
    label: "Commercial",
    icon: BsClipboardData,
  },
  {
    label: "Non-commercial",
    icon: LuClipboardPenLine,
  },
];

export interface Bank {
  id: number;
  name: string;
  code: string;
}

export type UserBankDetailsModalProps = {
  open: boolean;
  setOpen: (v: boolean) => void;
  selectedBank: Bank | null;
  setSelectedBank: (bank: Bank | null) => void;
  bankSearch: string;
  setBankSearch: (search: string) => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
  filteredBanks: Bank[];
  accountNumber: string;
  setAccountNumber: (num: string) => void;
  accountName: string;
  isVerifying: boolean;
  isSaving: boolean;
  error: string;
  handleBankSave: () => void;
};

export const frameworks = [
  { label: "Next.js", value: "next.js" },
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Svelte", value: "svelte" },
];

export const authButtons = [
  {
    label: "Login",
    href: "/sign-in",
  },
  {
    label: "Register",
    href: "/sign-up",
  },
];

export const navLinks = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Our Products",
    href: "/products",
    icon: AiOutlineProduct,
  },
  {
    label: "Affiliate Program",
    href: "/affiliate-program",
    icon: PiNetworkDuotone,
  },
  {
    label: "About Us",
    href: "/about-us",
    icon: SiOnlyoffice,
  },
  {
    label: "Contact Us",
    href: "/contact-us",
    icon: BiSupport,
  },
  {
    label: "Circles",
    href: "/circles",
    icon: SlFeed,
  },
];

export const socialMedia = [
  {
    label: "Facebook",
    href: "/",
    icon: FaFacebook,
  },
  {
    label: "Twitter",
    href: "/",
    icon: BsTwitterX,
  },
  {
    label: "Instagram",
    href: "/",
    icon: FiInstagram,
  },
  {
    label: "Tiktok",
    href: "/",
    icon: IoLogoTiktok,
  },
];

export const userFormSchema = z.object({
  username: z.string().nullable(),
  email: z.string().min(1),
});

export const productFormSchema = z.object({
  clerkId: z.string().min(1),
  userId: z.string().min(1),
  type: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  brand: z.string().min(1),
  model: z.string(),
  condition: z.string().min(1),
  SEO: z.array(z.string()),
  category: z.string().min(1),
  subCategory: z.string().min(1),
  SKU: z.string().nullable(),
  barcode: z.string().nullable(),
  barcodeNumber: z.string().nullable(),
  qrCode: z.string().nullable(),
  colors: z.array(z.string()),
  sizes: z.array(z.string()),
  material: z.string().nullable(),
  dimensions: z.string().nullable(),
  technicalSpecifications: z.array(z.string()),
  specialFeatures: z.array(z.string()),
  compatibility: z.array(z.string()),
  images: z.array(z.string()),
  videoLink: z.string().nullable(),
  embedLink: z.string().nullable(),
  embedAffiliateLink: z.string().nullable(),
  manufacturingDate: z.string().nullable(),
  batchNumber: z.string().nullable(),
  expiryDate: z.string().nullable(),
  shippingWeight: z.string().nullable(),
  shippingMethod: z.string().nullable(),
  shippingCost: z.string().nullable(),
  deliveryTime: z.string().nullable(),
  returnPolicy: z.string().nullable(),
  accessMethod: z.string().nullable(),
  quantity: z.coerce.number().min(1),
  minimumOrder: z.coerce.number().nullable(),
  warranty: z.string().nullable(),
  certifications: z.array(z.string()),
  audienceDemographics: z.array(z.string()),
  ageRange: z.string().nullable(),
});

export const messageFormSchema = z.object({
  messageTitle: z.string().nullable(),
  message: z.string().min(1),
  senderId: z.string().min(1),
  recipientId: z.string().min(1),
  status: z.string().min(1),
});

export const upsellFormSchema = z.object({
  upsellerId: z.string().min(1, "Unauthorized!"),
  contentId: z.string(),
  originalPrice: z.string().min(1, "An original price is required to proceed"),
  upsellPrice: z.coerce
    .number()
    .min(1, "You must quote a price before proceeding"),
});

export const resellFormSchema = z.object({
  resellerId: z.string().min(1, "Unauthorized!"),
  contentId: z.string(),
  originalPrice: z.string().min(1, "An original price is required to proceed"),
  commission: z.string().min(1, "A commission is required to proceed"),
  commissionType: z.string().min(1),
});

export interface resellFormClient {
  commission: number;
  commissionType: string;
  originalPrice: number;
  fixedCommission?: number;
  contentId: string;
  resellerId: string;
}

export interface buyFormClient {
  contentId: string;
  buyerCustomerId: string;
}

export interface upsellFormClient {
  upsellPrice: number;
  originalPrice: number;
  contentId: string;
  upsellerId: string;
}

export const contentFormSchema = z.object({
  type: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  userId: z.string().min(1),
  clerkId: z.string().min(1),
  price: z.coerce.number().min(1),
  commissionType: z.string().min(1),
  imageLinks: z.array(z.string()).optional(),
  slug: z.string().min(1).optional(),
});

export const productFormSchemaClient = z.object({
  type: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  brand: z.string().min(1),
  model: z.string(),
  condition: z.string().min(1),
  SEO: z.array(z.string()),
  category: z.string().min(1),
  subCategory: z.string().min(1),
  SKU: z.string().nullable(),
  barcode: z.string().nullable(),
  barcodeNumber: z.string().nullable(),
  qrCode: z.string().nullable(),
  colors: z.array(z.string()),
  sizes: z.array(z.string()),
  material: z.string().nullable(),
  dimensions: z.string().nullable(),
  technicalSpecifications: z.array(z.string()),
  specialFeatures: z.array(z.string()),
  compatibility: z.array(z.string()),
  images: z.array(z.string()),
  videoLink: z.string().nullable(),
  embedLink: z.string().nullable(),
  embedAffiliateLink: z.string().nullable(),
  manufacturingDate: z.string().nullable(),
  batchNumber: z.string().nullable(),
  expiryDate: z.string().nullable(),
  shippingWeight: z.string().nullable(),
  shippingMethod: z.string().nullable(),
  shippingCost: z.string().nullable(),
  deliveryTime: z.string().nullable(),
  returnPolicy: z.string().nullable(),
  accessMethod: z.string().nullable(),
  quantity: z.coerce.number().min(1),
  minimumOrder: z.coerce.number().nullable(),
  warranty: z.string().nullable(),
  certifications: z.array(z.string()),
  audienceDemographics: z.array(z.string()),
  ageRange: z.string().nullable(),
});

export type EditProductFormData = {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string;
  model: string;
  SEO: string[];
  category: string;
  subCategory: string;
  SKU: string;
  barcode: string;
  barcodeNumber: string;
  qrCode: string;
  colors: string[];
  material: string;
  dimensions: string;
  technicalSpecifications: string[];
  sizes: string[];
  specialFeatures: string[];
  accessMethod: string;
  condition: string;
  compatibility: string[];
  embedLink: string;
  embedAffiliateLink: string;
  images: string[];
  videoLink: string;
  manufacturingDate: string;
  batchNumber: string;
  shippingWeight: string;
  shippingMethod: string;
  shippingCost: string;
  deliveryTime: string;
  returnPolicy: string;
  quantity: number;
  minimumOrder: number;
  certifications: string[];
  warranty: string;
  audienceDemographics: string[];
  ageRange: string;
  expiryDate: string;
};

export type contentFormSchemaClient = {
  type: string;
  title: string;
  description: string;
  userId: string;
  price: number;
  commissionType: string;
  slug?: string;
};

export function timeAgo(date: string | Date) {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) {
    return Math.floor(interval) + "y"; // years
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + "mth"; // months
  }
  interval = seconds / 604800;
  if (interval > 1) {
    return Math.floor(interval) + "Wk"; // weeks
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + "D"; // days
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + "hr"; // hours
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + "min."; // minutes
  }
  return Math.floor(seconds) + "s"; // seconds
}

export const whyUsData = [
  {
    label: "Create Connections",
    sublabel: "Turn your audience into loyal customers with every post.",
    icon: Edit,
  },
  {
    label: "Add Product",
    sublabel: "Upload products, set commissions, and start earning instantly.",
    icon: Plus,
  },
  {
    label: "Share and Earn",
    sublabel: "Promoters earn guaranteed commissions on every sale.",
    icon: FaNairaSign,
  },
  {
    label: "Holistic Analysis",
    sublabel: "Track sales and engagement — know what converts.",
    icon: Eye,
  },
  {
    label: "Security & Transparency",
    sublabel: "KYC'd sellers + trust scores = safe, confident commerce.",
    icon: Lock,
  },
  {
    label: "Review & Grow",
    sublabel: "Build credibility, grow earnings, and expand your reach.",
    icon: GiCrystalGrowth,
  },
];

export interface NotificationAttributes {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  createdAt: string;
  isRead: boolean;
}

export type userDetailsAttributes = {
  id: string;
  clerkId: string;
  email: string;
  username: string | null;
  profilePicture: string | null;
  bannerImage: string | null;
  bio: string | null;
  location: string | null;
  websites: string[];
  links: string[];
  isNewUser: boolean;
  isVerified: boolean | null;
  age: number | null;
  name: string | null;
  verificationStatus: string;
  hasShownVerifiedModal: boolean;
  hasShownStoreModal: boolean;
  phoneNumber: string | null;
  storeSubscriptionStatus: string | null;
  refCode: string | null;
  referredBy: string | null;
  interactions: Interaction[];
  createdAt: string | Date;
  updatedAt: string | Date;

  // Relations - only what's selected in basicUserDetailsSelect
  bankDetails: Array<{
    id: string;
    type: string;
    name: string;
    accountNumber: string;
    bankCode: string;
    currency: string;
    userId: string;
  }>;

  products: Array<{
    id: string;
    name: string;
    images: string[];
    videoLink: string | null;
  }>;

  resourcePacks: Array<{
    id: string;
    type: string;
    timeSpan: number;
    beginTime: string | null;
    endTime: string | null;
    name: string | null;
    used: number | null;
    quantity: number | null;
    userId: string;
    targetCategories: string[];
  }>;
  notifications: NotificationAttributes[];
};

export const features = [
  {
    icon: Users,
    title: "Get more customers",
    desc: "Expand your reach and tap into into a larger pool of potential customers.",
    gradient: "from-purple-500 to-pink-500",
    iconBg: "bg-purple-50 dark:bg-purple-900/20",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    icon: ShoppingBag,
    title: "Shop with Ease",
    desc: "Enjoy a seamless shopping experience with unbeatable prices.",
    gradient: "from-blue-500 to-cyan-500",
    iconBg: "bg-blue-50 dark:bg-blue-900/20",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    icon: Share2,
    title: "Earn Commissions",
    desc: "Promoters earn guaranteed commissions on every conversion.",
    gradient: "from-green-500 to-emerald-500",
    iconBg: "bg-green-50 dark:bg-green-900/20",
    iconColor: "text-green-600 dark:text-green-400",
  },
];

export const carouselSlides = [
  {
    id: 1,
    image: "/assets/marketing/carousel-slide-1.png",
    title: "Connect & Collaborate",
    description: "Vendors, promoters, and buyers — connected",
  },
  {
    id: 2,
    image: "/assets/marketing/carousel-slide-2.png",
    title: "Seamless Transactions",
    description:
      "Secure payments. Automated payouts. Every sale tracked and guaranteed.",
  },
  {
    id: 3,
    image: "/assets/marketing/carousel-slide-3.png",
    title: "Grow Your Business",
    description:
      "Scale with thousands of active & motivated promoters turning followers into buyers.",
  },
  {
    id: 4,
    image: "/assets/marketing/carousel-slide-4.png",
    title: "Trusted Platform",
    description:
      "Verified sellers + smart trust score = safer, more confident commerce.",
  },
];

export const stats = [
  { icon: TrendingUp, value: "10K+", label: "Active Vendors" },
  { icon: Shield, value: "99.9%", label: "Secure Transactions" },
  { icon: Zap, value: "24/7", label: "Support Available" },
];

// Color schemes for each card (matching CirclesIntro style)
export const colorSchemes = [
  {
    gradient: "from-purple-500 to-pink-500",
    iconBg: "bg-purple-50 dark:bg-purple-900/20",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    gradient: "from-blue-500 to-cyan-500",
    iconBg: "bg-blue-50 dark:bg-blue-900/20",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    gradient: "from-green-500 to-emerald-500",
    iconBg: "bg-green-50 dark:bg-green-900/20",
    iconColor: "text-green-600 dark:text-green-400",
  },
  {
    gradient: "from-orange-500 to-red-500",
    iconBg: "bg-orange-50 dark:bg-orange-900/20",
    iconColor: "text-orange-600 dark:text-orange-400",
  },
  {
    gradient: "from-indigo-500 to-purple-500",
    iconBg: "bg-indigo-50 dark:bg-indigo-900/20",
    iconColor: "text-indigo-600 dark:text-indigo-400",
  },
  {
    gradient: "from-teal-500 to-green-500",
    iconBg: "bg-teal-50 dark:bg-teal-900/20",
    iconColor: "text-teal-600 dark:text-teal-400",
  },
];
