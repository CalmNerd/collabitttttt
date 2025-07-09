import { create } from 'zustand';
import { YouTubeChannelResponse } from '@/lib/types/social';

interface SocialState {
    youtubeChannel: YouTubeChannelResponse['data'] | null;
    metaConnectionData: Record<string, unknown> | null;
    isLoading: boolean;
    error: string | null;
}

interface SocialStore extends SocialState {
    setYouTubeChannel: (data: YouTubeChannelResponse['data']) => void;
    setMetaConnectionData: (data: Record<string, unknown>) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: SocialState = {
    youtubeChannel: null,
    metaConnectionData: null,
    isLoading: false,
    error: null,
};

export const useSocialStore = create<SocialStore>((set) => ({
    ...initialState,

    setYouTubeChannel: (data) => set({ youtubeChannel: data }),
    setMetaConnectionData: (data) => set({ metaConnectionData: data }),
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    reset: () => set(initialState),
})); 