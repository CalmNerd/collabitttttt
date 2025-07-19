import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { campaignApi } from '@/lib/api/campaigns';
import { AppliedCampaign, CampaignFilters, PaginationMeta } from '@/lib/types/campaign';

export const useAppliedCampaigns = () => {
  const pathname = usePathname();
  const isInfluencer = pathname.startsWith('/influencer');
  
  const [appliedCampaigns, setAppliedCampaigns] = useState<AppliedCampaign[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<CampaignFilters>({});

  const fetchAppliedCampaigns = useCallback(async (newFilters?: CampaignFilters) => {
    // Only fetch applied campaigns if user is an influencer
    if (!isInfluencer) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Ensure applied campaigns always use the correct orderBy
      const appliedCampaignsFilters = {
        ...newFilters,
        orderBy: 'campaign.endDate',
        orderDirection: 'DESC',
        limit: 12
      };

      // Update filters if new ones are provided
      if (newFilters) {
        setFilters(appliedCampaignsFilters);
      }

      // Get current filters with applied campaigns specific settings
      const currentFilters = appliedCampaignsFilters;

      const response = await campaignApi.getAppliedCampaigns(currentFilters);

      if (response.success) {
        setAppliedCampaigns(response.data.data);
        setMeta(response.data.meta);
      } else {
        throw new Error(response.error || 'Failed to fetch applied campaigns');
      }
    } catch (err: unknown) {
      const error = err as Error;
      setError(error.message || 'An error occurred while fetching applied campaigns');
    } finally {
      setIsLoading(false);
    }
  }, [isInfluencer]);

  // Handle pagination
  const handlePageChange = useCallback((page: number) => {
    if (!isInfluencer) return;
    
    fetchAppliedCampaigns({ 
      ...filters, 
      page,
      orderBy: 'campaign.endDate',
      orderDirection: 'ASC',
      limit: 12
    });
  }, [isInfluencer, filters, fetchAppliedCampaigns]);

  // Handle filters
  const handleFilterChange = useCallback((newFilters: CampaignFilters) => {
    if (!isInfluencer) return;
    
    // Reset to page 1 when filters change and ensure correct orderBy
    fetchAppliedCampaigns({ 
      ...newFilters, 
      page: 1,
      orderBy: 'campaign.endDate',
      orderDirection: 'ASC',
      limit: 12
    });
  }, [isInfluencer, fetchAppliedCampaigns]);

  // Initial fetch
  useEffect(() => {
    if (isInfluencer) {
      fetchAppliedCampaigns({ 
        page: 1, 
        limit: 12, 
        orderBy: 'campaign.endDate', 
        orderDirection: 'ASC' 
      });
    }
  }, [isInfluencer]);

  return {
    appliedCampaigns,
    meta,
    isLoading,
    error,
    filters,
    fetchAppliedCampaigns,
    handlePageChange,
    handleFilterChange,
  };
}; 