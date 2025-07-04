import { useCallback } from 'react';
import { socialApi } from '@/lib/api/social';
import { useSocialStore } from '@/stores/socialStore';

export const useSocial = () => {
    const {
        youtubeChannel,
        isLoading,
        error,
        setYouTubeChannel,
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

    return {
        youtubeChannel,
        isLoading,
        error,
        fetchYouTubeChannel,
        reset
    };
}; 