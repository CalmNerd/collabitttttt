import { create } from 'zustand';
import { YouTubeChannelResponse, InstagramMetricsData } from '@/lib/types/social';

interface SocialState {
    youtubeChannel: YouTubeChannelResponse['data'] | null;
    instagramMetrics: InstagramMetricsData | null;
    metaConnectionData: Record<string, unknown> | null;
    isLoading: boolean;
    error: string | null;
}

interface SocialStore extends SocialState {
    setYouTubeChannel: (data: YouTubeChannelResponse['data']) => void;
    setInstagramMetrics: (data: InstagramMetricsData) => void;
    setMetaConnectionData: (data: Record<string, unknown>) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: SocialState = {
    youtubeChannel: null,
    instagramMetrics: null,
    metaConnectionData: null,
    isLoading: false,
    error: null,
};

export const useSocialStore = create<SocialStore>((set) => ({
    ...initialState,

    setYouTubeChannel: (data) => set({ youtubeChannel: data }),
    setInstagramMetrics: (data) => set({ instagramMetrics: data }),
    setMetaConnectionData: (data) => set({ metaConnectionData: data }),
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    reset: () => set(initialState),
})); 