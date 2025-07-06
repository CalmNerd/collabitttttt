'use client'

import { useState, useEffect, useCallback } from 'react';
import { brandApi } from '@/lib/api/brand';
import { Campaign, CampaignApplicant, CampaignFilters, PaginationMeta } from '@/lib/types/campaign';

interface UseApplicantsProps {
  initialCampaigns?: Campaign[];
  filters?: CampaignFilters;
}

interface UseApplicantsReturn {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  applicants: CampaignApplicant[];
  loading: boolean;
  modalLoading: boolean;
  error: string | null;
  modalError: string | null;
  currentPage: number;
  totalPages: number;
  activeTab: string;
  meta: PaginationMeta | null;
  fetchCampaigns: () => Promise<void>;
  selectCampaign: (campaignId: number) => Promise<void>;
  handlePageChange: (page: number) => void;
  handleTabChange: (tab: string) => void;
  handleFilterChange: (filters: CampaignFilters) => Promise<void>;
  updateApplicationStatus: (
    campaignId: string,
    categoryId: string,
    applicationId: string,
    status: 'ACCEPT' | 'REJECT' | 'PENDING'
  ) => Promise<void>;
  updateEntriesPerPage: (limit: number) => Promise<void>;
}

export const useApplicants = ({ initialCampaigns, filters: initialFilters }: UseApplicantsProps = {}): UseApplicantsReturn => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns || []);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [applicants, setApplicants] = useState<CampaignApplicant[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState('All');
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState<CampaignFilters>(initialFilters || {});
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await brandApi.getBrandCampaigns(filters);
      if (response.success) {
        setCampaigns(response.data.data);
        setMeta(response.data.meta);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
      setCampaigns([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchApplicants = useCallback(async (campaignId: string, page: number, status?: string) => {
    try {
      setModalLoading(true);
      setModalError(null);
      const response = await brandApi.getCampaignApplicants(
        campaignId,
        page,
        limit,
        status === 'All' ? undefined : status
      );
      if (response.success) {
        setApplicants(response.data.data);
        setTotalPages(response.data.meta.totalPages);
      }
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to fetch applicants');
      setApplicants([]);
      setTotalPages(1);
    } finally {
      setModalLoading(false);
    }
  }, [limit]);

  const selectCampaign = useCallback(async (campaignId: number) => {
    try {
      setModalLoading(true);
      setModalError(null);
      
      // First, try to find the campaign in the existing campaigns list
      const existingCampaign = campaigns.find(c => c.id === campaignId);
      if (existingCampaign) {
        setSelectedCampaign(existingCampaign);
        setCurrentPage(1);
        setActiveTab('All');
        await fetchApplicants(campaignId.toString(), 1);
        return;
      }

      // If not found, fetch all campaigns and find the one we need
      const response = await brandApi.getBrandCampaigns();
      if (response.success) {
        const campaign = response.data.data.find(c => c.id === campaignId);
        if (campaign) {
          setSelectedCampaign(campaign);
          setCurrentPage(1);
          setActiveTab('All');
          await fetchApplicants(campaignId.toString(), 1);
        } else {
          throw new Error('Campaign not found');
        }
      }
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to fetch campaign details');
      setSelectedCampaign(null);
    } finally {
      setModalLoading(false);
    }
  }, [campaigns, fetchApplicants]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    if (selectedCampaign) {
      fetchApplicants(selectedCampaign.id.toString(), page, activeTab);
    }
  }, [selectedCampaign, activeTab, fetchApplicants]);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1);
    if (selectedCampaign) {
      fetchApplicants(selectedCampaign.id.toString(), 1, tab);
    }
  }, [selectedCampaign, fetchApplicants]);

  const handleFilterChange = useCallback(async (newFilters: CampaignFilters) => {
    setFilters(newFilters);
    try {
      setLoading(true);
      setError(null);
      const response = await brandApi.getBrandCampaigns(newFilters);
      if (response.success) {
        setCampaigns(response.data.data);
        setMeta(response.data.meta);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
      setCampaigns([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateApplicationStatus = useCallback(async (
    campaignId: string,
    categoryId: string,
    applicationId: string,
    status: 'ACCEPT' | 'REJECT' | 'PENDING'
  ) => {
    try {
      setModalLoading(true);
      setModalError(null);
      const response = await brandApi.updateApplicationStatus(campaignId, categoryId, applicationId, status);
      if (response.success) {
        await fetchApplicants(campaignId, currentPage, activeTab);
      }
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to update application status');
    } finally {
      setModalLoading(false);
    }
  }, [currentPage, activeTab, fetchApplicants]);

  const updateEntriesPerPage = useCallback(async (newLimit: number) => {
    setLimit(newLimit);
    setCurrentPage(1);
    if (selectedCampaign) {
      await fetchApplicants(selectedCampaign.id.toString(), 1, activeTab);
    }
  }, [selectedCampaign, activeTab, fetchApplicants]);

  useEffect(() => {
    if (!initialCampaigns) {
      fetchCampaigns();
    }
  }, [initialCampaigns, fetchCampaigns]);

  return {
    campaigns,
    selectedCampaign,
    applicants,
    loading,
    modalLoading,
    error,
    modalError,
    currentPage,
    totalPages,
    activeTab,
    meta,
    fetchCampaigns,
    selectCampaign,
    handlePageChange,
    handleTabChange,
    handleFilterChange,
    updateApplicationStatus,
    updateEntriesPerPage,
  };
}; 