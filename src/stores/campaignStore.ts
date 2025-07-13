import { create } from 'zustand';
import { Campaign, PaginationMeta as Meta, CampaignFilters, CampaignCounts } from '@/lib/types/campaign';

interface CampaignState {
  campaigns: Campaign[];
  counts: CampaignCounts | null;
  meta: Meta | null;
  isLoading: boolean;
  error: string | null;
  filters: CampaignFilters;
  selectedCampaign: Campaign | null;
  setCampaigns: (campaigns: Campaign[]) => void;
  setCounts: (counts: CampaignCounts) => void;
  setMeta: (meta: Meta) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: CampaignFilters) => void;
  setSelectedCampaign: (campaign: Campaign | null) => void;
  updateCampaignApplication: (campaignId: number, hasApplied: boolean) => void;
  reset: () => void;
}

const initialState = {
  campaigns: [],
  counts: null,
  meta: null,
  isLoading: false,
  error: null,
  selectedCampaign: null,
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
  setSelectedCampaign: (campaign) => set({ selectedCampaign: campaign }),
  updateCampaignApplication: (campaignId, hasApplied) => set((state) => ({
    campaigns: state.campaigns.map(campaign =>
      campaign.id === campaignId ? { ...campaign, hasApplied } : campaign
    ),
    selectedCampaign: state.selectedCampaign?.id === campaignId 
      ? { ...state.selectedCampaign, hasApplied }
      : state.selectedCampaign,
  })),
  reset: () => set(initialState),
})); 