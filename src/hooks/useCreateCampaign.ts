import { useState } from 'react';
import { campaignApi, checkSimilarCampaigns, UpdateCampaignRequest } from '@/lib/api/campaigns';
import { CampaignsResponse } from '@/lib/types/campaign';

interface CreateCampaignRequest {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  banner?: string;
  niche: string[];
  collaborationType: 'paid' | 'barter' | 'both';
  influencerCategories: {
    name: string;
    type: 'mega' | 'macro' | 'micro' | 'nano';
    noOfInfluencers: number;
    minimumPayment?: number;
    maximumPayment?: number;
    negotiablePayment: boolean;
    contentRequirements: {
      name: 'Instagram Posts' | 'Instagram Stories' | 'Instagram Reels';
      value: number;
    }[];
  }[];
}

export const useCreateCampaign = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCampaign = async (data: CreateCampaignRequest): Promise<CampaignsResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await campaignApi.createCampaign(data as unknown as Parameters<typeof campaignApi.createCampaign>[0]);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create campaign';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const updateCampaign = async (id: string, data: UpdateCampaignRequest): Promise<CampaignsResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await campaignApi.updateCampaign(id, data);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update campaign';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const checkCampaignName = async (name: string) => {
    try {
      const response = await checkSimilarCampaigns(name);
      return response;
    } catch (error) {
      console.error('Error checking campaign name:', error);
      return { success: false, error: 'Failed to check campaign name' };
    }
  };

  return {
    createCampaign,
    updateCampaign,
    checkCampaignName,
    isLoading,
    error,
  };
}; 