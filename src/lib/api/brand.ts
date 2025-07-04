import { API_ENDPOINTS } from '@/constants/endpoints';
import { BrandVerificationData, BrandVerificationResponse, UploadResponse } from '../types/brand';
import api from './axios';
import { CampaignsResponse, CampaignApplicantsResponse } from '@/lib/types/campaign';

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
    getBrandCampaigns: async (): Promise<CampaignsResponse> => {
        const response = await api.get(API_ENDPOINTS.campaigns.brandCampaigns);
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