import { API_ENDPOINTS } from '@/constants/endpoints';
import { CampaignsResponse, CampaignFilters } from '@/lib/types/campaign';
import api from './axios';

export const influencerCampaignApi = {
  getInfluencerCampaigns: async (filters?: CampaignFilters): Promise<CampaignsResponse> => {
    const queryParams = new URLSearchParams();
    
    if (filters) {
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.dateRange) queryParams.append('dateRange', filters.dateRange);
      if (filters.niche) queryParams.append('niche', filters.niche.toString());
    }

    const url = `${API_ENDPOINTS.influencers.campaigns}?${queryParams.toString()}`;
    const response = await api.get<CampaignsResponse>(url);
    return response.data;
  },
}; 