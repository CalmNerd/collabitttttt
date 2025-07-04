import { API_ENDPOINTS } from '@/constants/endpoints';
import { YouTubeChannelResponse } from '../types/social';
import api from './axios';

export const socialApi = {
    getYouTubeChannel: async (): Promise<YouTubeChannelResponse> => {
        const response = await api.get(API_ENDPOINTS.social.youtube.channel);
        return response.data;
    }
}; 