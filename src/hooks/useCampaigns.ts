import { useCallback, useEffect, useRef } from 'react';
import { campaignApi } from '@/lib/api/campaigns';
import { useCampaignStore } from '@/stores/campaignStore';
import { CampaignFilters } from '@/lib/types/campaign';

export const useCampaigns = (initialFilters?: CampaignFilters) => {
  const {
    campaigns,
    counts,
    meta,
    isLoading,
    error,
    filters,
    setCampaigns,
    setCounts,
    setMeta,
    setLoading,
    setError,
    setFilters,
    updateCampaignApplication,
    reset
  } = useCampaignStore();

  const fetchCampaigns = useCallback(async (newFilters?: CampaignFilters) => {
    try {
      setLoading(true);
      setError(null);

      // Update filters if new ones are provided
      if (newFilters) {
        setFilters(newFilters);
      }

      // Get current filters from store
      const currentFilters = useCampaignStore.getState().filters;
      
      const response = await campaignApi.getCampaigns(currentFilters);
      
      if (response.success) {
        setCampaigns(response.data.data);
        setCounts(response.data.counts);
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
  }, [setLoading, setError, setFilters, setCampaigns, setCounts, setMeta]);

  // Load more campaigns for infinite scroll
  const loadMoreCampaigns = useCallback(async () => {
    if (!meta?.hasNextPage || isLoading) return;

    try {
      setLoading(true);
      setError(null);

      const nextPage = meta.nextPage || meta.page + 1;
      const currentFilters = useCampaignStore.getState().filters;
      
      const response = await campaignApi.getCampaigns({
        ...currentFilters,
        page: nextPage
      });
      
      if (response.success) {
        // Append new campaigns to existing ones
        const currentCampaigns = useCampaignStore.getState().campaigns;
        setCampaigns([...currentCampaigns, ...response.data.data]);
        setCounts(response.data.counts);
        setMeta(response.data.meta);
        setFilters({ ...currentFilters, page: nextPage });
      } else {
        throw new Error(response.error || 'Failed to fetch more campaigns');
      }
    } catch (err: unknown) {
      const error = err as Error;
      setError(error.message || 'An error occurred while fetching more campaigns');
    } finally {
      setLoading(false);
    }
  }, [meta, isLoading, setLoading, setError, setCampaigns, setCounts, setMeta, setFilters]);

  // Handle pagination
  const handlePageChange = useCallback((page: number) => {
    fetchCampaigns({ ...filters, page });
  }, [filters, fetchCampaigns]);

  // Handle filters
  const handleFilterChange = useCallback((newFilters: CampaignFilters) => {
    // Reset to page 1 when filters change
    fetchCampaigns({ ...newFilters, page: 1 });
  }, [fetchCampaigns]);

  // Only run the initial fetch once, with the correct filters
  const didInitialFetch = useRef(false);

  useEffect(() => {
    if (!didInitialFetch.current) {
      fetchCampaigns(initialFilters || { page: 1, limit: 12, orderBy: 'startDate', orderDirection: 'DESC' });
      didInitialFetch.current = true;
    }
  }, [fetchCampaigns, initialFilters]);

  return {
    campaigns,
    counts,
    meta,
    isLoading,
    error,
    filters,
    fetchCampaigns,
    loadMoreCampaigns,
    handlePageChange,
    handleFilterChange,
    updateCampaignApplication,
    reset
  };
};