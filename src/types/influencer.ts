import { User } from "@/lib/types/auth";
import { MetaData, YouTubeData } from "@/lib/types/new-social";
import { InstagramMetricsResponse, YouTubeChannelResponse } from "@/lib/types/social";

export interface Influencer {
  influencerId: number;
  fullName: string | null;
  bio: string | null;
  followerCount: number;
  niche: string[];
  socialMediaUrl: string | null;
  gender: string | null;
  age: number | null;
  profilePicture: string | null;
  coverImage: string | null;
  baseFare: number;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  countryCode: string | null;
  metaConnectionData: Record<string, unknown> | null;
  category: string;
  isPurchased: boolean;
  isAddedToCart: boolean;
  isAddedToWishlist: boolean;
  collaborations: Collaboration[];
  user?: User;
  youtubeData?: YouTubeData | null;
  metaData?: MetaData | null;
}

export interface Collaboration {
  brandId: number;
  name: string;
  username: string;
  logo: string | null;
  banner: string | null;
  campaignName: string;
  campaignId: number;
  campaignBanner: string | null;
}

export interface ApiResponse<T> {
  message: string;
  error: string;
  success: boolean;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface InfluencerFilters {
  gender?: string;
  niche?: string;
  city?: string;
  minAge?: number;
  maxAge?: number;
  minFollowers?: number;
  maxFollowers?: number;
  page?: number;
  limit?: number;
  search?: string;
  collaborationType?: string;
  isAddedToCart?: boolean;
}

export interface Cart {
  id: string;
  isCheckedOut: boolean;
  createdAt: string;
  updatedAt: string;
  brand: User | null;
  addedByInfluencer: User | null;
  influencers: Influencer[];
  data: Influencer[];
}
export interface CartResponse {
  message: string;
  error: string;
  success: boolean;
  data: Cart | null;
}

export interface CheckoutResponse {
  message: string;
  error: string;
  success: boolean;
  data: {
    status: string;
    transactionId: string;
    amount: number;
    currency: string;
    timestamp: string;
  };
}

export interface WishlistItem extends Influencer {
  likedAt: string;
} 

// export interface User {
//   id: number;
//   username: string;
//   email: string;
//   role: string;
//   youtubeAccessToken?: string | null;
//   youtubeRefreshToken?: string | null;
//   metaAccessToken?: string | null;
//   metaRefreshToken?: string | null;
//   linkedinAccessToken?: string | null;
//   createdAt?: string;
//   updateAt?: string;
//   influencer?: Influencer;
// } 