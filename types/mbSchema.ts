import { ZodNullable } from "zod/v3";

export interface User {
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
  isVerified: boolean;
  isAdmin: boolean;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BasicUser {
  id: string;
  clerkId: string;
  email: string;
  username: string | null;
  profilePicture: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// PRODUCT TYPES
// ============================================================================

export interface Product {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string;
  model: string | null;
  condition: string;
  sizes: string[];
  published: boolean | null;
  createdAt: string;
  updatedAt: string;
  quantity: number;
}

export interface FormattedProduct {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string;
  model: string | null;
  condition: string;
  sizes: string[];
  published: boolean | null;
  createdAt: string;
  quantity: number;
  updatedAt: string;
}

// ============================================================================
// INTERACTION TYPES
// ============================================================================

export interface Interaction {
  id: string;
  clerkId: string;
  contentId: string | null;
  type: string;
  userId: string | null;
  message: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Like {
  id: string;
  clerkId: string;
  userId: string | null;
  contentId: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  userId: string | null;
  message: string;
  contentId: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FormattedComment {
  id: string;
  body: string;
  createdAt: string;
  user: {
    username: string | null;
    profilePicture: string | null;
  } | null;
  _sent?: boolean;
}

export interface Rating {
  id: string;
  clerkId: string;
  userId: string | null;
  contentId: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// TRANSACTION TYPES
// ============================================================================

export interface Upsell {
  id: string;
  upsellerId: string;
  contentId: string;
  originalPrice: number;
  upsellPrice: number;
  vendorId: string | null;
  customerId: string | null;
  upsellFinalPrice: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Resell {
  id: string;
  resellerId: string;
  buyerId: string | null;
  vendorId: string | null;
  contentId: string;
  commission: number;
  originalPrice: number;
  commissionType: string;
  resellFinalPrice: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Buy {
  id: string;
  contentId: string | null;
  buyerCustomerId: string;
  finalPrice: number | null;
  price: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Flag {
  id: string;
  flaggerId: string;
  contentId: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// CONTENT TYPES (RAW FROM API)
// ============================================================================

export interface RawComment {
  id: string;
  message: string;
  createdAt: string;
  user?: {
    username: string | null;
    profilePicture: string | null;
  } | null;
}

export interface InfiniteFeedPage {
  contents: FormattedContent[];
  nextCursor: string | null;
}

export interface RawContent {
  id: string;
  clerkId: string;
  userId: string;
  productId: string | null;
  type: string;
  title: string;
  slug: string;
  description: string;
  commissionType: string | null;
  commissionAmount: number | null;
  price: number | null;
  salePrice: number | null;
  links: string[];
  imageLinks: string[];
  videoLink: string | null;
  beginTime: string | null;
  channels: string[];
  location: string | null;
  palette: string | null;
  published: boolean | null;
  createdAt: string;
  updatedAt: string;
  user: BasicUser;
  product: Product | null;
  interactions?: Interaction[];
  likes?: Like[];
  ratings?: Rating[];
  upsells?: { id: string }[];
  resells?: { id: string }[];
  flags?: Flag[];
  buys?: Buy[];

  _count?: {
    interactions?: number;
    likes?: number;
    comments?: number;
    buys?: number;
    ratings?: number;
    upsells?: number;
    resells?: number;
    flags?: number;
  };

  comments: RawComment[];

  poll?: {
    id: string,
    contentId: string,
    question: string,
    options: string[],
    votes: {
      id: string,
      pollId: string,
      userId: string,
      optionIndex: number
    }[]
  }[] | null;

  _optimistic?: boolean;
  _sent?: boolean;
}

// ============================================================================
// FORMATTED CONTENT (CLIENT-SIDE DISPLAY)
// ============================================================================

export interface FormattedContent {
  id: string;
  clerkId: string;
  userId: string;
  slug: string;
  productId: string | null;
  type: string;
  title: string;
  description: string;
  commissionType: string;
  commissionAmount: string;
  price: string;
  salePrice: string | null;
  links: string[];
  imageLinks: string[];
  videoLink: string | null;
  channels: string[];
  location: string | null;
  palette: string | null;
  createdAt: string;
  updatedAt: string;
  poll: {
    id: string,
    contentId: string,
    question: string,
    options: string[],
    votes: {
      id: string,
      pollId: string,
      userId: string,
      optionIndex: number
    }[]
  }[] | null;

  // Related entities
  user: BasicUser;
  product: FormattedProduct | null;

  // Interaction arrays (empty arrays for now, populated by batch stats)
  interactions: Interaction[];
  likes: Like[];
  comments: FormattedComment[];
  ratings: Rating[];
  upsells: { id: string }[];
  resells: { id: string }[];
  flags: Flag[];
  buys: Buy[];

  // UI helpers
  commentsCount?: number;
  _optimistic: boolean;
  _sent?: boolean;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface FeedResponse {
  contents: RawContent[];
  nextCursor: string | null;
}

export interface UserDetailsResponse {
  userDetails: UserDetails;
}

// ============================================================================
// USER DETAILS (FROM BASIC-DETAILS API)
// ============================================================================

export interface BankDetails {
  id: string;
  accountNumber: string;
  bankCode: string;
  name: string;
  userId: string;
}

export interface ResourcePack {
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
}

export interface Notification {
  id: string;
  message: string;
  link: string | null;
  type: string | null;
  title: string;
  recipientId: string;
}

export interface ContentSummary {
  id: string;
  title: string;
  description: string;
  type: string;
  imageLinks: string[];
  createdAt: string;
  resells: { id: string }[];
  interactions: { id: string }[];
  upsells: { id: string }[];
  likes: { id: string }[];
  comments: { id: string }[];
  flags: { id: string }[];
  buys: { id: string; price: number | null; finalPrice: number | null }[];
  product: {
    id: string;
    name: string;
    images: string[];
    videoLink: string | null;
  } | null;
}

export interface Follower {
  status: string;
  follower: {
    id: string;
    username: string | null;
  };
}

export interface Following {
  status: string;
  following: {
    id: string;
    username: string | null;
  };
}

export interface UserDetails {
  id: string;
  clerkId: string;
  username: string | null;
  email: string;
  name: string | null;
  profilePicture: string | null;
  bannerImage: string | null;
  bio: string | null;
  location: string | null;
  age: number | null;
  phoneNumber: string | null;
  websites: string[];
  links: string[];
  isNewUser: boolean;
  isVerified: boolean;
  refCode: string | null;
  referredBy: string | null;
  storeSubscriptionStatus: string | null;
  createdAt: string;
  updatedAt: string;
  interactions: { id: string }[];
  bankDetails: BankDetails[];
  products: {
    id: string;
    name: string;
    images: string[];
    videoLink: string | null;
  }[];
  resourcePacks: ResourcePack[];
  notifications: Notification[];
  contents: ContentSummary[];
  followers: Follower[];
  following: Following[];
}

// ============================================================================
// HELPER FUNCTION: Format Content for Client Display
// ============================================================================

export function formatContent(content: RawContent): FormattedContent {
  return {
    id: content.id,
    clerkId: content.clerkId,
    userId: content.userId,
    slug: content.slug,
    productId: content.productId,
    type: content.type,
    title: content.title,
    description: content.description,
    poll: content.poll ?? null,

    // Format monetary values
    commissionType: content.commissionType ?? "Fixed",
    commissionAmount: content.commissionAmount
      ? `₦${content.commissionAmount.toLocaleString()}`
      : "₦0",
    price: `₦${Number(content.price || 0).toLocaleString()}`,
    salePrice: content.salePrice
      ? `₦${Number(content.salePrice).toLocaleString()}`
      : null,

    // Arrays
    links: content.links,
    imageLinks: content.imageLinks,
    videoLink: content.videoLink,
    channels: content.channels,
    location: content.location,
    palette: content.palette,

    // Dates
    createdAt: content.createdAt,
    updatedAt: content.updatedAt,

    // Related entities
    user: content.user,
    product: content.product
      ? {
        id: content.product.id,
        clerkId: content.product.clerkId,
        userId: content.product.userId,
        type: content.product.type,
        name: content.product.name,
        description: content.product.description,
        brand: content.product.brand,
        model: content.product.model,
        condition: content.product.condition,
        sizes: content.product.sizes,
        published: content.product.published,
        createdAt: content.product.createdAt,
        updatedAt: content.product.updatedAt,
        quantity: content.product.quantity,
      }
      : null,

    // Interactions (always arrays)
    interactions: content.interactions || [],
    likes: content.likes || [],
    ratings: content.ratings || [],
    upsells: content.upsells || [],
    resells: content.resells || [],
    flags: content.flags || [],
    buys: content.buys || [],
    comments: (content.comments || []).map((c) => ({
      id: c.id,
      body: c.message,
      createdAt: c.createdAt,
      user: c.user
        ? {
          username: c.user.username,
          profilePicture: c.user.profilePicture,
        }
        : null,
    })),
    commentsCount: content._count?.comments ?? content.comments?.length ?? 0,
    _optimistic: false,
  };
}


export interface InfiniteFeedPage {
  contents: FormattedContent[];
  nextCursor: string | null;
}

export interface SWRInfiniteFeedResponse {
  data: InfiniteFeedPage[] | undefined;
  size: number;
  setSize: (
    size: number | ((size: number) => number)
  ) => Promise<InfiniteFeedPage[] | undefined>;
  isValidating: boolean;
  mutate: (
    data?:
      | InfiniteFeedPage[]
      | Promise<InfiniteFeedPage[]>
      | ((
        currentData?: InfiniteFeedPage[]
      ) => InfiniteFeedPage[] | Promise<InfiniteFeedPage[]>),
    shouldRevalidate?: boolean
  ) => Promise<InfiniteFeedPage[] | undefined>;
}

export interface DashboardStats {
  // Customer & Transaction Metrics
  totalCustomers: number;
  customersChange: number;

  // Revenue Metrics
  totalRevenue: number;
  revenueChange: number;
  weeklyRevenue: number;

  // Sales Metrics
  totalSales: number;
  salesChange: number;
  todaySales: number;

  // Resell Metrics
  totalResells: number;
  weeklyResells: number;
  pendingResells: number;

  // Upsell Metrics
  totalUpsells: number;
  weeklyUpsells: number;
  pendingUpsells: number;

  // Product Metrics
  activeProducts: number;
  productsChange: number;
  totalProducts: number;

  // Content Metrics
  publishedContent: number;
  totalViews: number;
  totalLikes: number;

  // Engagement
  followerCount: number;
  followingCount: number;

  // Recent Activity
  recentTransactions: RecentTransaction[];

  // Performance
  conversionRate: number;
  averageOrderValue: number;


}

export interface RecentTransaction {
  id: string;
  type: string;
  amount: number;
  customer: string;
  date: Date;
  status: string;
}

export interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  dueDate?: Date;
  type: string;
}

export interface MetricChange {
  value: number;
  percentage: number;
  trend: 'up' | 'down' | 'neutral';
}