import { useCallback, useEffect } from 'react';
import { influencerCampaignApi } from '@/lib/api/influencer-campaigns';
import { useInfluencerCampaignStore } from '@/stores/influencerCampaignStore';
import { CampaignFilters } from '@/lib/types/campaign';

export const useInfluencerCampaigns = () => {
  const {
    campaigns,
    meta,
    isLoading,
    error,
    filters,
    setCampaigns,
    setMeta,
    setLoading,
    setError,
    setFilters,
    reset
  } = useInfluencerCampaignStore();

  const fetchCampaigns = useCallback(async (newFilters?: CampaignFilters) => {
    try {
      setLoading(true);
      setError(null);

      // Update filters if new ones are provided
      if (newFilters) {
        setFilters(newFilters);
      }

      // Get current filters from store
      const currentFilters = useInfluencerCampaignStore.getState().filters;

      const response = await influencerCampaignApi.getInfluencerCampaigns(currentFilters);

      if (response.success) {
        setCampaigns(response.data.data);
        setMeta(response.data.meta);
      } else {
        throw new Error(response.error || 'Failed to fetch campaigns');
      }
    } catch (err: unknown) {
      const error = err as Error;
      setError(error.message || 'An error occurred while fetching campaigns');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError, setFilters, setCampaigns, setMeta]);

  // Handle pagination
  const handlePageChange = useCallback((page: number) => {
    fetchCampaigns({ ...filters, page });
  }, [filters, fetchCampaigns]);

  // Handle filters
  const handleFilterChange = useCallback((newFilters: CampaignFilters) => {
    // Reset to page 1 when filters change
    fetchCampaigns({ ...newFilters, page: 1 });
  }, [fetchCampaigns]);

  // Initial fetch
  useEffect(() => {
    fetchCampaigns({ page: 1, limit: 12});
  }, [fetchCampaigns]);

  return {
    campaigns,
    meta,
    isLoading,
    error,
    filters,
    fetchCampaigns,
    handlePageChange,
    handleFilterChange,
    reset
  };
}; 