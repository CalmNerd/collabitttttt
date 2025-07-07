import { API_ENDPOINTS } from '@/constants/endpoints';
import { BrandVerificationData, BrandVerificationResponse, UploadResponse } from '../types/brand';
import api from './axios';
import { CampaignsResponse, CampaignApplicantsResponse, CampaignFilters } from '@/lib/types/campaign';

export const brandApi = {
    verifyBrand: async (data: BrandVerificationData): Promise<BrandVerificationResponse> => {
        const response = await api.post(API_ENDPOINTS.brands.verify, data);
        return response.data;
    },

    uploadFile: async (file: File): Promise<UploadResponse> => {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await api.post(API_ENDPOINTS.upload, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Get brand's campaigns
    getBrandCampaigns: async (filters?: CampaignFilters): Promise<CampaignsResponse> => {
        // Start with base URL
        const baseUrl = API_ENDPOINTS.campaigns.list;
        const queryParams = new URLSearchParams();
        
        // Always add isBrand=true
        queryParams.append('isBrand', 'true');
        
        // Add other filters
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    // For arrays, append each value separately
                    if (Array.isArray(value)) {
                        value.forEach(v => queryParams.append(key, v.toString()));
                    } else {
                        queryParams.append(key, value.toString());
                    }
                }
            });
        }

        const url = `${baseUrl}?${queryParams.toString()}`;
        const response = await api.get(url);
        return response.data;
    },

    // Get campaign applicants with pagination and filters
    getCampaignApplicants: async (
        campaignId: string,
        page: number = 1,
        limit: number = 10,
        status?: string
    ): Promise<CampaignApplicantsResponse> => {
        const queryParams = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            ...(status && { status: status.toUpperCase() })
        });

        const url = `${API_ENDPOINTS.campaigns.applicants(campaignId)}?${queryParams.toString()}`;
        const response = await api.get(url);
        return response.data;
    },

    // Update application status
    updateApplicationStatus: async (
        campaignId: string,
        categoryId: string,
        applicationId: string,
        status: 'ACCEPT' | 'REJECT' | 'PENDING'
    ): Promise<{ success: boolean; message: string }> => {
        const url = API_ENDPOINTS.campaigns.updateApplicationStatus(campaignId, categoryId, applicationId);
        const response = await api.patch(url, { type: status });
        return response.data;
    }
}; 