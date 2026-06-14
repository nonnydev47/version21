// ========================
// User & Relations
// ========================

import { Prisma } from "@/lib/generated/prisma";

export interface User {
  id: string;
  clerkId: string;
  email: string;
  username: string | null;

  // added to match Prisma
  refCode: string | null;
  referredBy: string | null;

  isNewUser: boolean;
  isVerified: boolean;

  comments: Comment[];
  complaints: Complaint[];
  contents: Content[];
  flags: Flag[];
  interactions: Interaction[];
  likes: Like[];
  receivedMessages: Message[];
  sentMessages: Message[];
  inConnects: Connect[];
  outConnects: Connect[];
  products: Product[];
  ratings: Rating[];
  resells: Resell[];
  expenditures: Transaction[];
  transactions: Transaction[];
  upsells: Upsell[];
  resourcePacks: ResourcePack[];

  // chat + notifications (aligned to Prisma)
  transactionMessages: TransactionMessage[];
  transactionParticipants: TransactionParticipant[];
  notifications: Notification[];

  links: string[];
  profilePicture: string | null;
  bio: string | null;
  location: string | null;
  websites: string[];
  phoneNumber: string | null;
  age: number | null;
  ranking: number | null;
  isVerifiedSeller: boolean | null;
  isAdmin: boolean | null;
  isBanned: boolean | null;
  isSuspended: boolean | null;
  isDeleted: boolean | null;
  isOnline: boolean | null;
  createdAt: Date;
  updatedAt: Date;
}

// ========================
// Connect
// ========================

export interface Connect {
  id: string;
  userAId: string;
  userBId: string;
  createdAt: Date;
  updatedAt: Date;
  userA: User;
  userB: User;
}

// ========================
// Product
// ========================

export interface Product {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string; // non-null in Prisma
  model: string | null;
  condition: string;
  SEO: string[];
  category: string;
  subCategory: string;
  SKU: string | null;
  barcode: string | null;
  barcodeNumber: string | null;
  qrCode: string | null;
  colors: string[];
  sizes: string[];
  material: string | null;
  dimensions: string | null;
  technicalSpecifications: string[];
  specialFeatures: string[];
  compatibility: string[];
  images: string[];
  videoLink: string | null;
  embedLink: string | null;
  embedAffiliateLink: string | null;
  manufacturingDate: string | null;
  batchNumber: string | null;
  expiryDate: string | null;
  shippingWeight: string | null;
  shippingMethod: string | null;
  shippingCost: string | null;
  deliveryTime: string | null;
  returnPolicy: string | null;
  accessMethod: string | null;
  quantity: number;
  minimumOrder: number | null;
  warranty: string | null;
  certifications: string[];
  audienceDemographics: string[];
  ageRange: string | null;
  published: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  contents: Content[];
  user: User;
  originalStock: number | null;
  Transactions: Transaction[];
}

// ========================
// Message
// ========================

export interface Message {
  id: string;
  messageTitle: string | null;
  message: string;
  status: string;
  senderId: string;
  recipientId: string;
  createdAt: Date;
  updatedAt: Date;
  recipient: User;
  sender: User;
}

// ========================
// Content
// ========================

export interface Content {
  id: string;
  clerkId: string;
  userId: string;
  productId: string | null;
  type: string;
  title: string;
  description: string;
  commissionType: string | null;
  commissionAmount: number | null;
  price: number | null;
  salePrice: number | null;
  slug: string | null;
  // removed `refCode` here to match Prisma
  links: string[];
  imageLinks: string[];
  videoLink: string | null;
  channels: string[];
  published: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  location: string | null;
  comments: Comment[];
  complaints: Complaint[];
  product: Product | null;
  user: User;
  flags: Flag[];
  interactions: Interaction[];
  likes: Like[];
  ratings: Rating[];
  resells: Resell[];
  upsells: Upsell[];
  beginTime: Date | null;
  palette: string | null;
  poll: Poll[];
  resourcePacks: ResourcePack[];
}

// ========================
// Poll
// ========================

export interface Poll {
  id: string;
  contentId: string;
  question: string;
  options: string[];
  createdAt: Date;
  updatedAt: Date;
  content: Content;
}

// ========================
// Complaint
// ========================

export interface Complaint {
  id: string;
  userId: string | null;
  contentId: string | null;
  content: Content | null;
  user: User | null;
}

// ========================
// Like
// ========================

export interface Like {
  id: string;
  clerkId: string;
  userId: string | null;
  contentId: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  user: User | null;
}

// ========================
// Rating
// ========================

export interface Rating {
  id: string;
  clerkId: string;
  userId: string | null;
  contentId: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  user: User | null;
}

// ========================
// Interaction
// ========================

export interface Interaction {
  id: string;
  clerkId: string;
  contentId: string | null; // optional in Prisma
  type: string;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // optional in Prisma
  content: Content | null;
  user: User | null;

  // present in Prisma schema
  message: string | null;
}

// ========================
// Comment
// ========================

export interface Comment {
  id: string;
  userId: string | null;
  message: string;
  contentId: string;
  createdAt: Date;
  updatedAt: Date;
  content: Content;
  user: User | null;
}

// ========================
// Upsell
// ========================

export interface Upsell {
  id: string;
  upsellerId: string;
  contentId: string;
  originalPrice: number;
  upsellPrice: number;
  customerId: string | null;
  updatedAt: Date;
  createdAt: Date;
  content: Content;
  upseller: User;

  // relation in Prisma
  transactionChatRooms: TransactionChatRoom[];
}

// ========================
// Resell
// ========================

export interface Resell {
  id: string;
  resellerId: string;
  originalPrice: number;
  resellPrice: number | null;
  commission: number;
  contentId: string;
  refCode: string;
  updatedAt: Date;
  createdAt: Date;
  content: Content;
  reseller: User;
}

// ========================
// Transaction
// ========================

export interface Transaction {
  id: string;
  sellerId: string;
  productId: string;
  buyerId: string;
  refCode: string | null;
  updatedAt: Date;
  createdAt: Date;
  buyer: User;
  product: Product;
  seller: User;
}

// ========================
// Flag
// ========================

export interface Flag {
  id: string;
  type: string;
  flaggerId: string;
  contentId: string;
  message: string | null;
  updatedAt: Date;
  createdAt: Date;
  content: Content;
  flagger: User;
}

// ========================
// ResourcePack
// ========================

export interface ResourcePack {
  id: string;
  type: string; // Targeted | Visibility, etc.
  userId: string;
  name: string | null;
  used: number | null;
  quantity: number | null;
  user: User;
  content: Content | null;
  contentId: string | null;
  price: number;
  targetCategories: string[];
  timeSpan: number;
  beginTime: Date | null;
  endTime: Date | null;
  updatedAt: Date;
  createdAt: Date;
}

// ========================
// Payment
// ========================

export interface Payment {
  id: string;
  reference: string;
  email: string;
  amount: number;
  status: string;
}

// ========================
// Transaction Chat
// ========================

export interface TransactionChatRoom {
  id: string;
  upsellId: string | null;
  participants: TransactionParticipant[];
  transactionMessages: TransactionMessage[];
  createdAt: Date;
  updatedAt: Date;
  upsell: Upsell | null;
}

export interface TransactionParticipant {
  id: string;
  transactionChatRoomId: string;
  userId: string;
  role: Role;
  transactionChatRoom: TransactionChatRoom;
  user: User;
}

export type Role = "BUYER" | "UPSELLER" | "VENDOR";

export interface TransactionMessage {
  id: string;
  content: string;
  senderId: string;
  transactionChatRoomId: string;
  createdAt: Date;
  sender: User;
  transactionChatRoom: TransactionChatRoom;
}

// ========================
// Notification
// ========================

export interface Notification {
  id: string;
  message: string;
  recipientId: string;
  link: string | null;
  type: string | null;
  title: string;
  createdAt: Date;
  recipient: User;
}

// ========================
// Helper / Derived Types
// ========================

// Product with extra “content-page” fields
export interface ProductWithDetails {
  id: string;
  title: string;
  price: number | null;
  createdAt: Date;
  updatedAt: Date;

  // product details
  type: string;
  brand: string; // non-null in Prisma
  model: string | null;
  condition: string;
  category: string;
  subCategory: string; // non-null in Prisma
  SKU: string | null;
  barcode: string | null;
  barcodeNumber: string | null;
  qrCode: string | null;
  material: string | null;
  dimensions: string | null;
  manufacturingDate: string | null;
  batchNumber: string | null;
  expiryDate: string | null;
  shippingWeight: string | null;
  shippingMethod: string | null;
  shippingCost: string | null;
  deliveryTime: string | null;
  returnPolicy: string | null;
  accessMethod: string | null;
  minimumOrder: number | null; // number to match Prisma Int?
  warranty: string | null;
  published: boolean;

  // arrays
  colors: string[];
  sizes: string[];
  technicalSpecifications: string[];
  specialFeatures: string[];
  compatibility: string[];
  certifications: string[];
  audienceDemographics: string[];

  // relations
  user: MinimalUser;
}

// Minimal (lean) content
export interface MinimalContent {
  id: string;
  slug: string | null;
  clerkId: string;
  userId: string;
  productId: string | null;
  type: string;
  title: string;
  description: string;
  commissionType: string | null;
  commissionAmount: number | null;
  price: number | null;
  salePrice: number | null;
  links: string[];
  imageLinks: string[];
  videoLink: string | null;
  channels: string[];
  published: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  location: string | null;
  beginTime: Date | null;
  palette: string | null;
}

export interface MinimalUser {
  id: string;
  clerkId: string;
  email: string;
  username: string | null;
  isNewUser: boolean;
  isVerified: boolean;
  links: string[];
  profilePicture: string | null;
  bio: string | null;
  location: string | null;
  websites: string[];
  phoneNumber: string | null;
  age: number | null;
  ranking: number | null;
  isVerifiedSeller: boolean | null;
  isAdmin: boolean | null;
  isBanned: boolean | null;
  isSuspended: boolean | null;
  isDeleted: boolean | null;
  isOnline: boolean | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductUser {
  id: string;
  username: string | null;
  profilePicture?: string | null;
  email?: string;
  clerkId?: string;
}

export interface ProductUser1 {
  id: string;
  username: string | null;
  profilePicture?: string | null;
  email?: string;
  clerkId?: string;
  isVerified?: boolean;
}

export type CommentWithReplies = {
  id: string;
  contentId: string;
  updatedAt: Date;
  createdAt: Date;
  userId: string | null;
  message: string;
  user?: ProductUser; // add this if you want to show avatar/username
  replies?: CommentWithReplies[];
  ratings: CommentRating[];
  // recursive type
};

export type CommentRating = {
  id: string;
  userId: string | null;
  type: "like" | "dislike";
};

// full content w/ extras
export type ContentWithExtras = Omit<
  Content,
  "comments" | "product" | "user"
> & {
  comments: CommentWithReplies[];
  product: (Product & { user: ProductUser }) | null;
  user: ProductUser1;
  ratings: CommentRating[];
};

// upsell w/ minimal content
export type UpsellWithDetails = Prisma.UpsellGetPayload<{
  include: {
    upseller: true;
    content: true;
    transactionChatRooms: {
      include: {
        participants: {
          include: { user: true };
        };
        transactionMessages: {
          include: { sender: true };
        };
      };
    };
  };
}>;

export type ResellWithDetails = Prisma.ResellGetPayload<{
  include: {
    reseller: true;
    content: {
      include: {
        user: true;
      };
    };
    transactionChatRooms: {
      include: {
        participants: {
          include: { user: true };
        };
        transactionMessages: {
          include: { sender: true };
        };
      };
    };
  };
}>;

// shape used by your CheckoutPage include
export interface TransactionChatRoomForCheckout {
  id: string;
  upsellId: string | null;
  createdAt: Date;
  updatedAt: Date;
  participants: {
    id: string;
    role: Role;
    userId: string;
    transactionChatRoomId: string;
    user: User; // Prisma includes this
  }[];
  transactionMessages: {
    id: string;
    content: string;
    senderId: string;
    transactionChatRoomId: string;
    createdAt: Date;
    sender: User; // Prisma includes this
  }[];
}

export const userDetailsInclude = Prisma.validator<Prisma.UserInclude>()({
  likes: true,
  ratings: true,
  contents: {
    include: {
      pageViews: true,
      likes: true,
      comments: true,
      ratings: true,
      resells: true,
      upsells: true,
      transactions: true,
      buys: {
        include: {
          buyCustomer: true,
          content: true,
        },
      },
      product: true,
    },
  },
  buys: {
    include: {
      buyCustomer: true,
      content: true,
    },
  },
  comments: true,
  products: true,
  pageViews: true,
  bankDetails: true,
  flags: true,
  interactions: {
    include: {
      user: true,
      content: true,
    },
  },
  receivedMessages: true,
  sentMessages: true,
  resells: true,
  upsells: true,
  expenditures: true,
  transactions: true,
  resourcePacks: {
    include: {
      content: true,
    },
  },
  notifications: true,
  followers: {
    select: {
      status: true,
      follower: {
        select: {
          username: true,
          id: true,
        },
      },
    },
  },
  following: {
    select: {
      status: true,
      following: {
        select: {
          username: true,
          id: true,
        },
      },
    },
  },
});

// Derive type straight from Prisma
export type UserDetailsPlusStore = Prisma.UserGetPayload<{
  include: typeof userDetailsInclude;
}>;

const productInclude = Prisma.validator<Prisma.ProductInclude>()({
  contents: true,
  user: true,
  Transactions: true,
});

export type ProductInDashboard = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export const userContentsInclude = Prisma.validator<Prisma.ContentInclude>()({
  product: {
    include: {
      user: true,
      contents: true,
      Transactions: true,
    },
  },
  comments: true,
  likes: true,
  buys: true,
  resells: true,
  upsells: true,
});

export type UserContent = Prisma.ContentGetPayload<{
  include: typeof userContentsInclude;
}>;
