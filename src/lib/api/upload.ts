import { API_ENDPOINTS } from '@/constants/endpoints';
import { UploadResponse } from '../types/upload';
import api from './axios';

export const uploadApi = {
    uploadFile: async (file: File): Promise<UploadResponse> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post(API_ENDPOINTS.upload, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
}; 