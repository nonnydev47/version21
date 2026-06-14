import { Buy } from './finalNew';

export interface User {
  id: string;
  clerkId: string;
  email: string;
  username?: string;
  products: Product[];
  contents: Content[];
  comments: Comment[];
  likes: Like[];
  ratings: Rating[];
  interactions: Interaction[];
  sentMessages: Message[];
  receivedMessages: Message[];
  transactions: Transaction[];
  expenditures: Transaction[];
  upsells: Upsell[];
  resells: Resell[];
  complaints: Complaint[];
  flags: Flag[];
  createdAt: Date;
  profilePicture: string;
  updatedAt: Date;
}

export interface FormattedContent {
  id: string;
  clerkId: string;
  user: {
    id: string;
    clerkId: string;
    email: string;
    username: string | null; // ✅ allow null
    createdAt: string;
    profilePicture: string | null;
    updatedAt: string;
  };
  interactions: Interaction[];
  product: FormattedProduct | null;
  palette: string | null;
  type: string;
  title: string;
  description: string;
  commissionType: string;
  commissionAmount: string | null;
  price: string;
  salePrice: string | null;
  links: string[];
  imageLinks: string[];
  videoLink?: string;
  comments: Comment[];
  channels: string[];
  productId: string | null;
  createdAt: Date;
  updatedAt: Date;
  location: string | null;
  likes: Like[];
  resells: Resell[];
  upsells: Upsell[];
  flags: Flag[];
  buys: Buy[];
  _optimistic: boolean;
}

export interface FormattedProduct {
  id: string;
  clerkId: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  brand: string;
  model?: string | null;
  condition: string;
  sizes: string[];
  published?: boolean | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  clerkId: string;
  userId: string;
  user: User;
  type: string;
  name: string;
  description: string;
  brand: string;
  model?: string;
  condition: string;
  SEO: string[];
  category: string;
  subCategory: string;
  SKU?: string;
  barcode?: string;
  barcodeNumber?: string;
  qrCode?: string;
  colors: string[];
  sizes: string[];
  material?: string;
  dimensions?: string;
  technicalSpecifications: string[];
  specialFeatures: string[];
  compatibility: string[];
  images: string[];
  videoLink?: string;
  embedLink?: string;
  embedAffiliateLink?: string;
  manufacturingDate?: string;
  batchNumber?: string;
  expiryDate?: string;
  shippingWeight?: string;
  shippingMethod?: string;
  shippingCost?: string;
  deliveryTime?: string;
  returnPolicy?: string;
  accessMethod?: string;
  quantity: number;
  minimumOrder?: number;
  warranty?: string;
  certifications: string[];
  audienceDemographics: string[];
  ageRange?: string;
  contents: Content[];
  Transactions: Transaction[];
  published?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// types/schemaTypes.ts
export interface UserDTO {
  id: string;
  username?: string | null;
  email?: string | null;
  clerkId: string;
  phoneNumber?: string | null;
}

export interface ProductDTO {
  id: string;
  clerkId: string;
  userId: string;
  user: UserDTO;
  type: string;
  name: string;
  description: string;
  brand?: string | null;
  model?: string | null;
  condition: string;
  category: string;
  subCategory: string;
  SKU?: string | null;
  barcode?: string | null;
  barcodeNumber?: string | null;
  qrCode?: string | null;
  material?: string | null;
  dimensions?: string | null;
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
  published?: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  // Media
  images: string[];
  videoLink?: string | null;
  embedLink?: string | null;
  embedAffiliateLink?: string | null;
  SEO: string[];
  colors: string[];
  sizes: string[];
  technicalSpecifications: string[];
  specialFeatures: string[];
  compatibility: string[];
  certifications: string[];
  audienceDemographics: string[];
}

export interface Message {
  id: string;
  messageTitle?: string;
  message: string;
  status: string;
  senderId: string;
  sender: User;
  recipientId: string;
  recipient: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface Content {
  id: string;
  clerkId: string;
  userId: string;
  user: User;
  productId?: string;
  product?: Product;
  type: string;
  title: string;
  description: string;
  commissionType: string;
  commissionAmount?: number;
  price: number;
  salePrice?: number;
  upsells: Upsell[];
  resells: Resell[];
  links: string[];
  imageLinks: string[];
  videoLink?: string;
  channels: string[];
  comments: Comment[];
  likes: Like[];
  ratings: Rating[];
  interactions: Interaction[];
  flags: Flag[];
  complaints: Complaint[];
  published?: boolean;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentDTO {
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
  links: string[];
  imageLinks: string[];
  videoLink?: string | null;
  channels: string[];
  published?: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  location?: string | null;
  comments: Comment[];
  product?: Product | null;
  user: User;
  // flags: Flag[+];
  interactions: Interaction[];
  likes: Like[];
  ratings: Rating[];
  resells: Resell[];
  upsells: Upsell[];
  beginTime?: Date | null;
  palette?: string | null;
}

export interface Complaint {
  id: string;
  userId?: string;
  user?: User;
  contentId?: string;
  content?: Content;
}

export interface Like {
  id: string;
  clerkId: string;
  userId?: string;
  user?: User;
  contentId: string;
  content: Content;
  type: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Rating {
  id: string;
  clerkId: string;
  userId?: string;
  user?: User;
  contentId: string;
  content: Content;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Interaction {
  id: string;
  clerkId: string;
  contentId: string;
  content: Content;
  type: string;
  userId?: string;
  user?: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  userId?: string;
  user?: User;
  message: string;
  contentId: string;
  content: Content;
  createdAt: Date;
  updatedAt: Date;
}

export interface Upsell {
  id: string;
  upsellerId: string;
  upseller?: User;
  contentId: string;
  content: Content;
  originalPrice: number;
  upsellPrice: number;
  updatedAt: Date;
  createdAt: Date;
}

export interface Resell {
  id: string;
  resellerId: string;
  reseller?: User;
  resellCommission: number;
  resellPrice?: number;
  contentId: string;
  content: Content;
  updatedAt: Date;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  sellerId: string;
  seller: User;
  productId: string;
  product: Product;
  buyerId: string;
  buyer: User;
  updatedAt: Date;
  createdAt: Date;
}

export interface Flag {
  id: string;
  type: string;
  flaggerId: string;
  flagger: User;
  contentId: string;
  message?: string;
  content: Content;
  updatedAt: Date;
  createdAt: Date;
}
