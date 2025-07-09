import api from './axios';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { ApiResponse, Influencer, InfluencerFilters, PaginatedResponse } from '@/types/influencer';

export interface UpdateInfluencerDto {
  fullName?: string;
  bio?: string;
  niche?: string[];
  profilePicture?: string;
  coverImage?: string;
}

export const influencerApi = {
  getInfluencers: async (filters?: InfluencerFilters & { search?: string }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get<ApiResponse<PaginatedResponse<Influencer>>>(
      `${API_ENDPOINTS.influencers.list}?${params.toString()}`
    );
    return response.data;
  },

  getInfluencerById: async (id: number) => {
    const response = await api.get<ApiResponse<Influencer>>(
      API_ENDPOINTS.influencers.detail(id.toString())
    );
    return response.data;
  },

  updateInfluencer: async (id: number, data: UpdateInfluencerDto) => {
    const response = await api.patch<ApiResponse<Influencer>>(
      API_ENDPOINTS.influencers.update(id.toString()),
      data
    );
    return response.data;
  },
}; 