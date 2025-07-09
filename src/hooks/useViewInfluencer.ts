import { useEffect } from 'react';
import { useViewInfluencerStore } from '@/stores/viewInfluencer';
import { useSocial } from './useSocial';
// import { toast } from 'react-hot-toast';

export const useViewInfluencer = (id: number) => {
  const { influencer, loading, error, fetchInfluencer } = useViewInfluencerStore();
  const { youtubeChannel, isLoading: socialLoading, error: socialError, fetchYouTubeChannel } = useSocial();

  useEffect(() => {
    if (id) {
      fetchInfluencer(id);
    }
  }, [id, fetchInfluencer]);

  useEffect(() => {
    if (influencer?.user?.youtubeAccessToken) {
      fetchYouTubeChannel();
    }
  }, [influencer, fetchYouTubeChannel]);

  // Handle errors
  useEffect(() => {
    if (error) {
      // toast.error(error);
      console.error(error);
    }
    if (socialError) {
      // toast.error(socialError);
      console.error(socialError);
    }
  }, [error, socialError]);

  return {
    influencer,
    youtubeChannel,
    loading: loading || socialLoading,
    error: error || socialError,
  };
}; 