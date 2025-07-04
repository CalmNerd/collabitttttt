import { Influencer } from '@/types/influencer';
import api from './axios';
import { API_ENDPOINTS } from '@/constants/endpoints';

interface UnlockedInfluencerResponse {
  message: string;
  error: string;
  success: boolean;
  data: Influencer[];
}

export const unlockedApi = {
  getRecentInfluencers: async (): Promise<UnlockedInfluencerResponse> => {
    const response = await api.get(API_ENDPOINTS.purchase.recent);
    return response.data;
  }
}; 