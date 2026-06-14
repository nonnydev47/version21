// lib/user-select.ts
import { socialMedia } from "./data";
import { Message, Prisma } from "./generated/prisma";

export const basicUserDetailsSelect = {
  id: true,
  clerkId: true,
  username: true,
  email: true,
  profilePicture: true,
  bannerImage: true,
  bio: true,
  location: true,
  websites: true,
  links: true,
  isNewUser: true,
  isVerified: true,
  verificationStatus: true,
  hasSeenVerifiedModal: true,
  hasSeenStoreModal: true,
  age: true,
  name: true,
  phoneNumber: true,
  storeSubscriptionStatus: true,
  refCode: true,
  referredBy: true,
  createdAt: true,
  updatedAt: true,

  receivedMessages: {
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      isRead: true,
      message: true,
      images: true,
      recipientId: true,
      messageTitle: true,
      senderId: true,
      files: true,
      video: true,
    }
  },

  bankDetails: {
    select: {
      id: true,
      type: true,
      name: true,
      accountNumber: true,
      bankCode: true,
      currency: true,
      userId: true,
      bankName: true,
      recipientCode: true,
      bankId: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  },
  mediaLinks: true,

  followers: {
    select: {
      id: true,
      status: true,
      follower: {
        select: {
          id: true,
          username: true,
          profilePicture: true,
        },
      },
    },
  },

  following: {
    select: {
      id: true,
      status: true,
      following: {
        select: {
          id: true,
          username: true,
          profilePicture: true,
        },
      },
    },
  },

  contents: {
    select: {
      id: true,
      title: true,
      description: true,
      imageLinks: true,
      videoLink: true,
      type: true,
      price: true,
      commissionAmount: true,
      commissionType: true,
      location: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          username: true,
          profilePicture: true,
        },
      },
      product: {
        select: {
          id: true,
          name: true,
          images: true,
          videoLink: true,
          description: true,
        },
      },
      likes: {
        select: {
          id: true,
          userId: true,
          type: true,
        },
      },
      ratings: {
        select: {
          id: true,
          userId: true,
          rating: true,
        },
      },
      comments: {
        select: {
          id: true,
          message: true,
          createdAt: true,
          user: {
            select: {
              username: true,
              profilePicture: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc" as const,
        },
      },
      interactions: true,
      buys: true,
    },
    orderBy: {
      createdAt: "desc" as const,
    },
  },

  products: {
    select: {
      id: true,
      name: true,
      images: true,
      videoLink: true,
      description: true,
    },
    take: 50,
  },

  resourcePacks: {
    select: {
      id: true,
      type: true,
      timeSpan: true,
      beginTime: true,
      endTime: true,
      name: true,
      used: true,
      quantity: true,
      userId: true,
      targetCategories: true,
    },
  },

  notifications: {
    select: {
      id: true,
      type: true,
      title: true,
      message: true,
      link: true,
      createdAt: true,
      isRead: true,
    },
    orderBy: {
      createdAt: "desc" as const,
    },
    take: 20,
  },

  interactions: {
    select: {
      id: true,
      type: true,
      userId: true,
      contentId: true,
      createdAt: true,
    },
  },
} as const;

// Generate base type from Prisma
type PrismaUserDetails = Prisma.UserGetPayload<{
  select: typeof basicUserDetailsSelect;
}>;

// Define your custom notification type
export interface NotificationAttributes {
  id: string;
  type: string | null;
  title: string;
  message: string;
  link: string | null;
  createdAt: string | Date;
  isRead: boolean | null;
}

// Define Interaction type (if not imported from elsewhere)
export interface Interaction {
  id: string;
  type: string;
  userId: string | null;
  contentId: string | null;
  createdAt: string | Date;
}

// Extend Prisma type with custom transformations
export type UserDetails = Omit<
  PrismaUserDetails,
  | "createdAt"
  | "updatedAt"
  | "notifications"
  | "interactions"
  | "hasSeenVerifiedModal"
  | "receivedMessages"
  | "hasSeenStoreModal"
> & {
  // Transform Date fields to accept both string and Date
  createdAt: string | Date;
  updatedAt: string | Date;

  // Use custom notification type
  notifications: NotificationAttributes[];

  // Ensure messages is correctly typed
  receivedMessages: Message[];

  // Use custom interaction type
  interactions: Interaction[];

  // Add your custom naming (if you prefer different names)
  hasShownVerifiedModal: boolean;
  hasShownStoreModal: boolean;

  // Add any additional computed/custom fields you need
  // For example:
  // isOwner?: boolean;
  // followersCount?: number;
  // followingCount?: number;
};

// Helper type for creating guest/default user details
export type UserDetailsInput = Partial<UserDetails> & {
  id: string;
  clerkId: string;
  email: string;
};

// Export a helper function to create default user details
export const createDefaultUserDetails = (
  overrides?: Partial<UserDetails>
): UserDetails => ({
  id: "",
  clerkId: "",
  email: "",
  username: null,
  profilePicture: null,
  bannerImage: null,
  bio: null,
  location: null,
  websites: [],
  links: [],
  mediaLinks: [],
  isNewUser: true,
  isVerified: false,
  verificationStatus: "not_started",
  hasShownVerifiedModal: false,
  hasShownStoreModal: false,
  age: null,
  name: null,
  phoneNumber: null,
  storeSubscriptionStatus: null,
  refCode: null,
  referredBy: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  bankDetails: [],
  notifications: [],
  products: [],
  resourcePacks: [],
  contents: [],
  followers: [],
  following: [],
  receivedMessages: [],
  interactions: [],
  ...overrides,
});

// Type guard to check if user details are valid (not guest)
export const isValidUserDetails = (userDetails: UserDetails): boolean => {
  return !!userDetails.clerkId && userDetails.clerkId !== "";
};

// Helper to transform Prisma result to UserDetails
export const transformPrismaToUserDetails = (
  prismaData: PrismaUserDetails
): UserDetails => {
  // normalize comments shape
  const normalizedContents = (prismaData.contents || []).map((c) => ({
    ...c,
    comments: (c.comments || []).map((cm) => ({
      id: cm.id,
      body: cm.message,
      message: cm.message ?? "",
      createdAt: cm.createdAt,
      user: cm.user ?? null,
    })),
  }));

  return {
    ...prismaData,
    receivedMessages: prismaData.receivedMessages,
    hasShownVerifiedModal: prismaData.hasSeenVerifiedModal,
    hasShownStoreModal: prismaData.hasSeenStoreModal,
    notifications: prismaData.notifications.map((n) => ({
      ...n,
      createdAt:
        n.createdAt instanceof Date ? n.createdAt.toISOString() : n.createdAt,
    })),
    interactions: prismaData.interactions.map((i) => ({
      ...i,
      createdAt:
        i.createdAt instanceof Date ? i.createdAt.toISOString() : i.createdAt,
    })),
    contents: normalizedContents,
  };
};
