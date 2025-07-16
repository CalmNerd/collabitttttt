import { useEffect } from 'react';
import { useViewInfluencerStore } from '@/stores/viewInfluencer';
// import { toast } from 'react-hot-toast';

export const useViewInfluencer = (id: number) => {
  const { influencer, loading, error, fetchInfluencer } = useViewInfluencerStore();

  useEffect(() => {
    if (id) {
      fetchInfluencer(id);
    }
  }, [id, fetchInfluencer]);

  // Handle errors
  useEffect(() => {
    if (error) {
      // toast.error(error);
      console.error(error);
    }
  }, [error]);

  return {
    influencer,
    loading,
    error,
  };
}; 