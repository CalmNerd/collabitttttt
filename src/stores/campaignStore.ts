import { create } from 'zustand';
import { Campaign, PaginationMeta as Meta, CampaignFilters, CampaignCounts } from '@/lib/types/campaign';

interface CampaignState {
  campaigns: Campaign[];
  counts: CampaignCounts | null;
  meta: Meta | null;
  isLoading: boolean;
  error: string | null;
  filters: CampaignFilters;
  setCampaigns: (campaigns: Campaign[]) => void;
  setCounts: (counts: CampaignCounts) => void;
  setMeta: (meta: Meta) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: CampaignFilters) => void;
  reset: () => void;
}

const initialState = {
  campaigns: [],
  counts: null,
  meta: null,
  isLoading: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
  },
};

export const useCampaignStore = create<CampaignState>((set) => ({
  ...initialState,

  setCampaigns: (campaigns) => set({ campaigns }),
  setCounts: (counts) => set({ counts }),
  setMeta: (meta) => set({ meta }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (filters) => set({ filters }),
  reset: () => set(initialState),
})); 