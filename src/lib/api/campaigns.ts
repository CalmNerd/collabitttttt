import { API_ENDPOINTS } from '@/constants/endpoints';
import { CampaignsResponse, CampaignFilters, Campaign, AppliedCampaignsResponse } from '@/lib/types/campaign';
import api from './axios';

export interface UpdateCampaignRequest {
  name?: string;
  description?: string;
  banner?: string;
  niche?: string[];
}

export const campaignApi = {
  // Get campaigns list with pagination and filters
  getCampaigns: async (filters?: CampaignFilters): Promise<CampaignsResponse> => {
    const queryParams = new URLSearchParams();
    
    if (filters) {
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      if (filters.niche) queryParams.append('niche', filters.niche.toString());
      if (filters.search) queryParams.append('q', filters.search);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.isBrand) queryParams.append('isBrand', filters.isBrand);
      if (filters.orderBy) queryParams.append('orderBy', filters.orderBy);
      if (filters.orderDirection) queryParams.append('orderDirection', filters.orderDirection);
      if (filters.isNegotiable !== undefined) queryParams.append('isNegotiable', filters.isNegotiable.toString());
      if (filters.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
      if (filters.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
      if (filters.collaborationType) queryParams.append('collaborationType', filters.collaborationType);
      if (filters.hasApplied !== undefined) queryParams.append('hasApplied', filters.hasApplied.toString());
      if (filters.isEligible !== undefined) queryParams.append('isEligible', filters.isEligible.toString());
    }

    const url = `${API_ENDPOINTS.campaigns.list}?${queryParams.toString()}`;
    const response = await api.get<CampaignsResponse>(url);
    return response.data;
  },

  // Get single campaign details
  getCampaignDetails: async (id: string): Promise<CampaignsResponse> => {
    const url = API_ENDPOINTS.campaigns.detail(id);
    const response = await api.get<CampaignsResponse>(url);
    return response.data;
  },

  // Create new campaign
  createCampaign: async (campaignData: Partial<Campaign>): Promise<CampaignsResponse> => {
    const response = await api.post(API_ENDPOINTS.campaigns.create, campaignData);
    return response.data;
  },

  // Update existing campaign
  updateCampaign: async (id: string, campaignData: UpdateCampaignRequest): Promise<CampaignsResponse> => {
    const response = await api.patch(API_ENDPOINTS.campaigns.update(id), campaignData);
    return response.data;
  },

  // Join a campaign with specific category
  joinCampaign: async (campaignId: string, categoryId: number, data: {
    resumeLink: string;
    portfolioLink: string | null;
  }): Promise<CampaignsResponse> => {
    const url = API_ENDPOINTS.campaigns.join(campaignId, categoryId.toString());
    const response = await api.post(url, data);
    return response.data;
  },

  // Get campaign applications
  getCampaignApplications: async (id: number): Promise<CampaignsResponse> => {
    const response = await api.get(API_ENDPOINTS.campaigns.applications(id.toString()));
    return response.data;
  },

  // Get applied campaigns for influencer
  getAppliedCampaigns: async (filters?: CampaignFilters): Promise<AppliedCampaignsResponse> => {
    const queryParams = new URLSearchParams();
    
    // Set default limit to 12 as requested
    const defaultLimit = 12;
    
    if (filters) {
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      else queryParams.append('limit', defaultLimit.toString());
      if (filters.niche) queryParams.append('niche', filters.niche.toString());
      if (filters.search) queryParams.append('q', filters.search);
      if (filters.orderBy) queryParams.append('orderBy', filters.orderBy);
      if (filters.orderDirection) queryParams.append('orderDirection', filters.orderDirection);
    } else {
      queryParams.append('limit', defaultLimit.toString());
    }

    const url = `${API_ENDPOINTS.campaigns.applied}?${queryParams.toString()}`;
    const response = await api.get<AppliedCampaignsResponse>(url);
    return response.data;
  }
};

export const checkSimilarCampaigns = async (name: string) => {
    try {
        const response = await api.get(`/campaigns/similar?q=${encodeURIComponent(name)}`)
        return response.data
    } catch (error) {
        console.error("Error checking similar campaigns:", error)
        throw error
    }
} 