import { useCallback } from 'react';
import { socialApi } from '@/lib/api/social';
import { useSocialStore } from '@/stores/socialStore';

export const useSocial = () => {
    const {
        youtubeChannel,
        instagramMetrics,
        isLoading,
        error,
        setYouTubeChannel,
        setInstagramMetrics,
        setLoading,
        setError,
        reset
    } = useSocialStore();

    const fetchYouTubeChannel = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await socialApi.getYouTubeChannel();
            
            if (response.success) {
                setYouTubeChannel(response.data);
            } else {
                throw new Error(response.error || 'Failed to fetch YouTube channel data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching YouTube channel data');
            console.error('Error fetching YouTube channel:', err);
        } finally {
            setLoading(false);
        }
    }, [setLoading, setError, setYouTubeChannel]);

    const fetchInstagramMetrics = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await socialApi.getInstagramMetrics();
            
            if (response.success) {
                setInstagramMetrics(response.data);
            } else {
                throw new Error(response.error || 'Failed to fetch Instagram metrics data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching Instagram metrics data');
            console.error('Error fetching Instagram metrics:', err);
        } finally {
            setLoading(false);
        }
    }, [setLoading, setError, setInstagramMetrics]);

    return {
        youtubeChannel,
        instagramMetrics,
        isLoading,
        error,
        fetchYouTubeChannel,
        fetchInstagramMetrics,
        reset
    };
}; 