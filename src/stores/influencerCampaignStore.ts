import { create } from 'zustand';
import { Campaign, PaginationMeta, CampaignFilters } from '@/lib/types/campaign';

interface InfluencerCampaignState {
  campaigns: Campaign[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  filters: CampaignFilters;
  setCampaigns: (campaigns: Campaign[]) => void;
  setMeta: (meta: PaginationMeta) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: CampaignFilters) => void;
  reset: () => void;
}

const initialState = {
  campaigns: [],
  meta: null,
  isLoading: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
  },
};

export const useInfluencerCampaignStore = create<InfluencerCampaignState>((set) => ({
  ...initialState,

  setCampaigns: (campaigns) => set({ campaigns }),
  setMeta: (meta) => set({ meta }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (filters) => set({ filters }),
  reset: () => set(initialState),
})); 