import { API_ENDPOINTS } from '@/constants/endpoints';
import { UserMeResponse } from '../types/social';
import api from './axios';

export const userApi = {
    getMe: async (): Promise<UserMeResponse> => {
        const response = await api.get(API_ENDPOINTS.user.me);
        return response.data;
    }
}; 