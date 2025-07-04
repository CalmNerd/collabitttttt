import { create } from 'zustand';
import { Influencer, InfluencerFilters } from '@/types/influencer';
import { influencerApi, UpdateInfluencerDto } from '@/lib/api/influencer';

interface InfluencerState {
  influencers: Influencer[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  loading: boolean;
  error: string | null;
  filters: InfluencerFilters;
  selectedInfluencer: Influencer | null;
  fetchInfluencers: (filters?: InfluencerFilters) => Promise<void>;
  fetchInfluencerById: (id: number) => Promise<void>;
  updateInfluencer: (id: number, data: UpdateInfluencerDto) => Promise<Influencer>;
  setFilters: (filters: InfluencerFilters) => void;
  clearFilters: () => void;
}

export const useInfluencerStore = create<InfluencerState>((set, get) => ({
  influencers: [],
  totalPages: 0,
  currentPage: 1,
  totalItems: 0,
  itemsPerPage: 10,
  loading: false,
  error: null,
  filters: {},
  selectedInfluencer: null,

  fetchInfluencers: async (filters?: InfluencerFilters) => {
    try {
      set({ loading: true, error: null });
      const mergedFilters = { ...get().filters, ...filters };
      const response = await influencerApi.getInfluencers(mergedFilters);
      set({
        influencers: response.data.data,
        totalPages: response.data.meta.totalPages,
        currentPage: response.data.meta.page,
        totalItems: response.data.meta.total,
        itemsPerPage: response.data.meta.limit,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch influencers' });
    } finally {
      set({ loading: false });
    }
  },

  fetchInfluencerById: async (id: number) => {
    try {
      set({ loading: true, error: null });
      const response = await influencerApi.getInfluencerById(id);
      set({ selectedInfluencer: response.data });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch influencer' });
    } finally {
      set({ loading: false });
    }
  },

  updateInfluencer: async (id: number, data: UpdateInfluencerDto) => {
    try {
      set({ loading: true, error: null });
      const response = await influencerApi.updateInfluencer(id, data);
      set({ selectedInfluencer: response.data });
      return response.data;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update influencer' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  setFilters: (filters: InfluencerFilters) => {
    set({ filters });
  },

  clearFilters: () => {
    set({ filters: {} });
  },
})); 