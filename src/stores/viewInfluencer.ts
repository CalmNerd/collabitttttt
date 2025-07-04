import { create } from 'zustand';
import { Influencer } from '@/types/influencer';
import { influencerApi } from '@/lib/api/influencer';

interface ViewInfluencerState {
  influencer: Influencer | null;
  loading: boolean;
  error: string | null;
  fetchInfluencer: (id: number) => Promise<void>;
  reset: () => void;
}

export const useViewInfluencerStore = create<ViewInfluencerState>((set) => ({
  influencer: null,
  loading: false,
  error: null,

  fetchInfluencer: async (id: number) => {
    try {
      set({ loading: true, error: null });
      const response = await influencerApi.getInfluencerById(id);
      set({ influencer: response.data });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch influencer' });
    } finally {
      set({ loading: false });
    }
  },

  reset: () => {
    set({
      influencer: null,
      loading: false,
      error: null,
    });
  },
})); 