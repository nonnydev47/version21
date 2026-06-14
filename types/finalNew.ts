/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma } from '@/lib/generated/prisma/client';
import { UserDetailsPlusStore } from './finalSchema';

export interface User {
  id: string;
  clerkId: string;
  email: string;
  username?: string | null;
  refCode?: string | null;
  referredBy?: string | null;
  storeSubscriptionStatus?: string | null;
  storeSubscriptionPlan?: string | null;
  storeSubscriptionStart?: Date | null;
  storeSubscriptionEnd?: Date | null;
  isNewUser: boolean;
  isVerified: boolean | null;
  profilePicture?: string | null;
  bio?: string | null;
  location?: string | null;
  websites?: string[];
  phoneNumber?: string | null;
  age?: number | null;
  ranking?: number | null;
  isVerifiedSeller?: boolean | null;
  isAdmin?: boolean | null;
  isBanned?: boolean | null;
  isSuspended?: boolean | null;
  isDeleted?: boolean | null;
  isOnline?: boolean | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  schedules?: Scheduler[];
  bankDetails?: BankDetails[];
  comments?: Comment[];
  contents?: Content[];
  flags?: Flag[];
  interactions?: Interaction[];
  likes?: Like[];
  pageViews?: PageView[];
  receivedMessages?: Message[];
  sentMessages?: Message[];
  followers?: Connect[];
  following?: Connect[];
  products?: Product[];
  ratings?: Rating[];
  resells?: Resell[];
  expenditures?: Transaction[];
  buys?: Buy[];
  transactions?: Transaction[];
  upsells?: Upsell[];
  resourcePacks?: ResourcePack[];
  transactionParticipants?: TransactionParticipant[];
  sentTransactionMessages?: TransactionMessage[];
  receivedTransactionMessages?: TransactionMessage[];
  notifications?: Notification[];
}

export interface BankDetails {
  id: string;
  type: string;
  name: string;
  accountNumber: string;
  bankCode: string;
  recipientCode?: string | null;
  currency: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user: User;
}

export interface Connect {
  id: string;
  followerId: string;
  followingId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  follower: User;
  following: User;
}

export interface Product {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string;
  model?: string | null;
  condition: string;
  SEO?: string[];
  category: string;
  subCategory: string;
  SKU?: string | null;
  barcode?: string | null;
  barcodeNumber?: string | null;
  qrCode?: string | null;
  colors?: string[];
  sizes?: string[];
  material?: string | null;
  dimensions?: string | null;
  technicalSpecifications?: string[];
  specialFeatures?: string[];
  compatibility?: string[];
  images?: string[];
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
  originalStock?: number | null;
  minimumOrder?: number | null;
  warranty?: string | null;
  certifications?: string[];
  audienceDemographics?: string[];
  ageRange?: string | null;
  published?: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  user: User;
  contents?: Content[];
  Transactions?: Transaction[];
}

export interface Message {
  id: string;
  messageTitle?: string | null;
  message: string;
  status: string;
  senderId: string;
  recipientId: string;
  images?: string[];
  video?: string | null;
  files?: string[];
  createdAt: Date;
  updatedAt: Date;
  sender: User;
  recipient: User;
}

export interface Content {
  id: string;
  clerkId: string;
  userId: string;
  productId?: string | null;
  type: string;
  title: string;
  description: string;
  commissionType?: string | null;
  commissionAmount?: number | null;
  price?: number | null;
  salePrice?: number | null;
  slug?: string | null;
  links?: string[];
  imageLinks?: string[];
  videoLink?: string | null;
  channels?: string[];
  published?: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  location?: string | null;

  user: User;
  product?: Product;
  comments?: Comment[];
  pageViews?: PageView[];
  flags?: Flag[];
  interactions?: Interaction[];
  likes?: Like[];
  ratings?: Rating[];
  resells?: Resell[];
  upsells?: Upsell[];
  buys?: Buy[];
  beginTime?: Date | null;
  palette?: string | null;
  poll?: Poll[];
  resourcePacks?: ResourcePack[];
  schedules?: Scheduler[];
}

export interface Poll {
  id: string;
  contentId: string;
  question: string;
  options: string[];
  createdAt: Date;
  updatedAt: Date;
  content: Content;
}

export interface Comment {
  id: string;
  userId?: string | null;
  message: string;
  parentId?: string | null;
  contentId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  content: Content;
  ratings?: RateComment[];
  parent?: Comment;
  replies?: Comment[];
}

export interface RateComment {
  id: string;
  userId?: string | null;
  type: string;
  commentId: string;
  createdAt: Date;
  updatedAt: Date;
  comment: Comment;
}

export interface Rating {
  id: string;
  clerkId: string;
  userId?: string | null;
  contentId: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  user?: User;
}

export interface Like {
  id: string;
  clerkId: string;
  userId?: string | null;
  contentId: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  user?: User;
}

export interface Interaction {
  id: string;
  clerkId: string;
  contentId?: string | null;
  type: string;
  userId?: string | null;
  message?: string | null;
  createdAt: Date;
  updatedAt: Date;
  content?: Content;
  user?: User;
}

export interface PageView {
  id: string;
  userId?: string | null;
  contentId?: string | null;
  userIdViewed?: string | null;
  contentIdViewed?: string | null;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  content?: Content;
}

export interface Flag {
  id: string;
  data: any;
  flaggerId: string;
  contentId: string;
  createdAt: Date;
  updatedAt: Date;
  flagger: User;
  content: Content;
}

export interface ResourcePack {
  id: string;
  type: string;
  userId: string;
  name?: string | null;
  used?: number | null;
  quantity?: number | null;
  price: number;
  targetCategories?: string[];
  timeSpan: number;
  beginTime?: Date | null;
  endTime?: Date | null;
  user: User;
  contentId?: string | null;
  content?: Content;
  schedules?: Scheduler[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Scheduler {
  id: string;
  userId: string;
  date?: Date | null;
  time?: string | null;
  description?: string | null;
  title?: string | null;
  contentId?: string | null;
  resourceId?: string | null;
  user: User;
  content?: Content;
  resourcePack?: ResourcePack;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  message: string;
  recipientId: string;
  link?: string | null;
  type?: string | null;
  title: string;
  createdAt: Date;
  recipient: User;
}

export interface Transaction {
  id: string;
  sellerId: string;
  productId: string;
  buyerId: string;
  refCode?: string | null;
  createdAt: Date;
  updatedAt: Date;
  buyer: User;
  seller: User;
  product: Product;
  scheduledSplits?: ScheduledSplit[];
}

export interface ScheduledSplit {
  id: string;
  paymentReference: string;
  vendorId?: string | null;
  upsellerId?: string | null;
  resellerId?: string | null;
  buyerId: string;
  transactionId: string;
  vendorAmount?: number | null;
  resellerAmount?: number | null;
  upsellerAmount?: number | null;
  platformAmount: number;
  status: SplitStatus;
  scheduledFor?: Date | null;
  executeWhen?: string | null;
  executedAt?: Date | null;
  attempts?: number;
  lastAttemptAt?: Date | null;
  failureReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum SplitStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export interface TransactionChatRoom {
  id: string;
  upsellId?: string | null;
  buyId?: string | null;
  resellId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  upsell?: Upsell;
  buy?: Buy;
  resell?: Resell;
  participants?: TransactionParticipant[];
  transactionMessages?: TransactionMessage[];
  payments?: Payment[];
}

export interface TransactionParticipant {
  id: string;
  transactionChatRoomId: string;
  userId: string;
  role: Role;
  transactionChatRoom: TransactionChatRoom;
  user: User;
}

export enum Role {
  BUYER = 'BUYER',
  UPSELLER = 'UPSELLER',
  VENDOR = 'VENDOR',
}

export interface TransactionMessage {
  id: string;
  status?: string | null;
  content: string;
  senderId: string;
  recipientId: string;
  transactionChatRoomId: string;
  createdAt: Date;
  sender: User;
  recipient: User;
  transactionChatRoom: TransactionChatRoom;
}

export interface Payment {
  id: string;
  reference: string;
  email: string;
  amount: number;
  status: string;
  transactionChatRoomId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  transactionChatRoom?: TransactionChatRoom;
  metadata?: PaymentMetadata;
  rawResponse?: any;
  scheduledSplit?: ScheduledSplit;
}

export interface PaymentMetadata {
  id: string;
  type: string;
  paymentId: string;
  transactionRoomId?: string | null;
  vendorId: string;
  upsellerId?: string | null;
  buyerId: string;
  resellerId?: string | null;
  itemsTotal: number;
  platformFee: number;
  payment: Payment;
}

export interface Payout {
  id: string;
  paymentReference: string;
  party: string;
  scheduledSplitId?: string | null;
  status: string;
  rawResponse?: any;
  createdAt: Date;
  updatedAt: Date;
  scheduledSplit?: ScheduledSplit;
}

export interface Upsell {
  id: string;
  upsellerId: string;
  contentId: string;
  originalPrice: number;
  upsellPrice: number;
  upsellFinalPrice?: number | null;
  customerId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  transactionChatRooms?: TransactionChatRoom[];
  upseller: User;
}

export interface Resell {
  id: string;
  resellerId: string;
  resellFinalPrice?: number | null;
  originalPrice: number;
  commission: number;
  commissionType: string;
  contentId: string;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  transactionChatRooms?: TransactionChatRoom[];
  reseller: User;
}

export interface Buy {
  id: string;
  buyerCustomerId: string;
  contentId?: string | null;
  price?: string | null;
  createdAt: Date;
  updatedAt: Date;
  content?: Content;
  transactionChatRooms?: TransactionChatRoom[];
  buyCustomer: User;
}

export interface ContactUsMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  consent: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserForMessageSearch = Prisma.UserGetPayload<{
  select: {
    id: true;
    profilePicture: true;
    username: true;
    isVerified: true;
    createdAt: true;
    followers: {
      select: {
        status: true;
        follower: {
          select: {
            id: true;
            username: true;
            profilePicture: true;
            isVerified: true;
          };
        };
      };
    };
    following: {
      select: {
        status: true;
        following: {
          select: {
            id: true;
            username: true;
            profilePicture: true;
            isVerified: true;
          };
        };
      };
    };
  };
}>;

export type BasicUserWithBank = {
  id: string;
  clerkId: string;
  username: string | null;
  referredBy: string | null;
  refCode: string | null;
  email: string;
  bankDetails:
  | {
    id: string;
    userId: string;
    accountNumber: string | null;
    bankCode: string | null;
    name: string | null;
    type: string | null;
    currency: string | null;
    recipientCode: string | null;
  }[]
  | null;
};

export type EarningsAndAnalyticsData = {
  // Raw data
  user: {
    id: string;
    username: string | null;
    email: string;
    clerkId: string;
    profilePicture: string | null;
  };

  // Raw arrays for filtering
  transactions: {
    id: string;
    status: string | null;
    price: number | null;
    createdAt: Date;
    buyer?: { id: string; username: string | null };
  }[];

  upsells: {
    id: string;
    originalPrice: number;
    upsellPrice: number;
    upsellFinalPrice: number | null;
    createdAt: Date;
    content: {
      title: string;
      id: string;
      imageLinks: string[]
    }
  }[];

  resells: {
    id: string;
    commission: number | null;
    resellFinalPrice: number | null;
    resellPrice: number;
    createdAt: Date;
    content: {
      title: string;
      id: string;
      imageLinks: string[]
    }
  }[];

  affiliates: number[];

  affiliateInfo: {
    id: string;
    username: string | null;
    profilePicture: string | null;
    boughtStore: boolean;
  }[],
  topBuyers: {
    buyerId: string;
    username: string;
    transactionCount: number;
  }[];
  topConvertingContents: {
    contentId: string;
    title: string;
    views: number;
    transactions: number;
    conversionRate: number;
    totalContentTransactions: number;
    price: number;
  }[];
  topConversionContents: {
    contentId: string;
    title: string;
    views: number;
    transactions: number;
    conversionRate: number;
    totalContentTransactions: number;
    price: number;
  }[];
  topViewedContents: {
    contentId: string;
    title: string;
    viewCount: number;
    likes: number;
    comments: number;
    rating: number;
    averageRating: string;
  }[];
  topFlaggedContents: {
    contentId: string;
    title: string;
    flagCount: number;
  }[];
  topCommentedContents: {
    contentId: string;
    title: string;
    commentCount: number;
    revenue: number;
    sales: number;
  }[];
  topRatedContents: {
    contentId: string;
    title: string;
    avgRating: number;
    ratingCount: number;
    contentSales: number;
    contentEarnings: number;
  }[];
  topLikedContents: {
    contentId: string;
    title: string;
    topLikeCount: number;
    sales: number;
    earnings: number;
  }[];
  topUpsellContents: {
    contentId: string;
    title: string;
    upsellCount: number;
    completedUpsells: number;
    totalUpsellRevenue: number;
  }[];
  topUpsellers: {
    upsellerId: string;
    username: string;
    upsellCount: number;
  }[];
  topResellContents: {
    contentId: string;
    title: string;
    resellCount: number;
    completedResells: number;
    totalResellRevenue: number;
  }[];
  topResellers: {
    resellerId: string;
    username: string;
    resellCount: number;
  }[];
  convertedAffiliateList: {
    affiliateId: string;
    userId: string;
    username: string;
  }[];
  flaggedContents: {
    contentId: string;
    title: string;
    flagCount: number;
  }[];
  noConvertingContentFound:
  | {
    contentId: string;
    title: string;
    viewCount: number;
  }
  | undefined;

  // Earnings calculations
  totalInfluence: number;
  totalRevenue: number;
  totalConnects: number;
  totalIncomingTransactionEarnings: number;
  totalExpenditures: number;
  netIncomingTransactionEarnings: number;
  totalUpsellAsVendorEarnings: number;
  totalCompletedUpsellAsUpsellerEarnings: number;
  totalResellAsVendorEarnings: number;
  totalCompletedResellAsResellerEarnings: number;
  totalAffiliateEarnings: number;

  // Analytics
  totalContentPageViews: number;
  totalContentLikes: number;
  vendorInfluence: number;
  resellerInfluence: number;
  upsellerInfluence: number;
  upsellContentsCount: number;
  followerCount: number;
  followingCount: number;
  totalTransactionCount: number;
  incomingTransactionCount: number;
  outgoingTransactionCount: number;
  completedIncomingTransactionCount: number;
  completedOutgoingTransactionCount: number;
  totalUpsellCount: number;
  totalResellCount: number;
  upsellsAsVendorCount: number;
  upsellsAsUpsellerCount: number;
  failedTransactionsCount: number;
  totalAffiliatesCount: number;
  totalLikesCount: number;
  totalCompletedUpsellCount: number;
  completedUpsellsAsVendorCount: number;
  completedUpsellsAsUpsellerCount: number;
  totalCompletedResellsCount: number;
  resellsAsVendorCount: number;
  completedResellsAsVendorCount: number;
  resellsAsResellerCount: number;
  completedResellsAsResellerCount: number;
  totalPendingTransactionsCount: number;
  totalContentViews: number;
  totalFlagsCount: number;
  totalCommentsCount: number;
  resellContentsCount: number;
  totalFlagCount: number;

  // Averages
  averageIncomingTransactionInPercentage: number;
  averageOutgoingTransactionInPercentage: number;
  averageUpsellMargin: number;
  averageResellMargin: number;

  // Conversion rates
  conversionRateOfUpsellAsUpseller: number;
  conversionRateOfUpsellAsVendor: number;
  globalUpsellConversionRate: number;
  conversionRateOfResellAsReseller: number;
  conversionRateOfResellAsVendor: number;
  globalResellConversionRate: number;

  // Profit margin
  vendorProfitMargin: number;
} | null;
