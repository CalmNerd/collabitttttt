import { API_ENDPOINTS } from '@/constants/endpoints';
import { YouTubeChannelResponse, InstagramMetricsResponse } from '../types/social';
import api from './axios';

export const socialApi = {
    getYouTubeChannel: async (): Promise<YouTubeChannelResponse> => {
        const response = await api.get(API_ENDPOINTS.social.youtube.channel);
        return response.data;
    },
    getInstagramMetrics: async (): Promise<InstagramMetricsResponse> => {
        const response = await api.get(API_ENDPOINTS.social.meta.metrics);
        return response.data;
    }
}; 