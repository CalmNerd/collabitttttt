// import { InfluencerType } from "./influencer";
import { User } from './auth';

export interface InfluencerCategory {
  id: number;
  name: string;
  type: 'nano' | 'micro' | 'macro' | 'mega';
  noOfInfluencers: number;
  contentRequirements: Record<string, number>;
  minimumPayment: number;
  maximumPayment: number;
  negotiablePayment: boolean;
}

export interface Campaign {
  id: number;
  name: string;
  description: string;
  banner: string | null;
  startDate: string;
  endDate: string;
  niche: string[];
  collaborationType: 'paid' | 'barter' | 'both';
  user: User;
  influencerCategories: InfluencerCategory[];
  createdAt: string;
  updateAt: string;
  hasApplied: boolean;
}

export interface CampaignCounts {
  ongoing: number;
  upcoming: number;
  past: number;
  total: number;
  applied?: number;
  eligible?: number;
  myCampaigns?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextPage: number | null;
  previousPage: number | null;
}

export interface CampaignsResponse {
  message: string;
  error: string;
  success: boolean;
  data: {
    data: Campaign[];
    counts: CampaignCounts;
    meta: PaginationMeta;
  };
}

export interface CampaignFilters {
  page?: number;
  limit?: number;
  niche?: string[] | string;
  search?: string;
  q?: string;
  status?: string;
  isBrand?: string;
  orderBy?: string;
  orderDirection?: string;
  dateRange?: string;
  isNegotiable?: boolean;
  minPrice?: number;
  maxPrice?: number;
  collaborationType?: 'paid' | 'barter' | 'both';
  id?: string;
  hasApplied?: boolean;
  isEligible?: boolean;
}

export interface CampaignRequirements {
  influencerType: 'nano' | 'micro' | 'macro' | 'mega';
  minFollowers: number;
  minEngagement: number;
  additionalRequirements?: string[];
}

export interface CampaignApplication {
  id: string;
  campaignId: string;
  influencerId: string;
  influencerName: string;
  cv: string;
  description: string;
  status: 'pending' | 'accepted' | 'rejected' | string;
  appliedAt: string;
}

export interface CampaignApplicant {
  id: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | string;
  resumeLink: string | null;
  portfolioLink: string | null;
  createdAt: string;
  updatedAt: string;
  influencer: User;
  category: InfluencerCategory;
}

export interface CampaignApplicantsResponse {
  message: string;
  error: string;
  success: boolean;
  data: {
    data: CampaignApplicant[];
    meta: PaginationMeta;
  };
}

export interface AppliedCampaign {
  id: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  resumeLink: string | null;
  portfolioLink: string | null;
  createdAt: string;
  updatedAt: string;
  campaign: Campaign;
  category: InfluencerCategory;
  influencer: User;
}

export interface AppliedCampaignsResponse {
  message: string;
  error: string;
  success: boolean;
  data: {
    data: AppliedCampaign[];
    meta: PaginationMeta;
  };
}