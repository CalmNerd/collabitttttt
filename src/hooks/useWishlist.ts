import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { wishlistApi } from '@/lib/api/wishlist';
import { WishlistResponse } from '@/types/wishlist';
import { Influencer } from '@/types/influencer';
import { useCartWishlistStore } from '@/stores/cartWishlistStore';

export const useWishlist = () => {
  const [wishlist, setWishlist] = useState<WishlistResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStates, setLoadingStates] = useState<Record<number, boolean>>({});

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await wishlistApi.getWishlist();
      setWishlist(response.data);
      
      // Update wishlist count in store
      const totalCount = response.data.reduce((sum, item) => sum + (item.influencers?.length || 0), 0);
      useCartWishlistStore.getState().setWishlistCount(totalCount);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch wishlist';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Single add
  const addToWishlist = useCallback(async (influencer: Influencer, onSuccess?: () => void) => {
    try {
      setLoadingStates(prev => ({ ...prev, [influencer.influencerId]: true }));
      setError(null);
      await wishlistApi.addToWishlist([influencer.influencerId]);
      await fetchWishlist();
      toast.success('Added to wishlist');
      if (onSuccess) onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add to wishlist';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingStates(prev => ({ ...prev, [influencer.influencerId]: false }));
    }
  }, [fetchWishlist]);

  // Bulk add to wishlist
  const addMultipleToWishlist = useCallback(async (influencers: Influencer[], onSuccess?: () => void) => {
    try {
      setLoading(true);
      setError(null);
      const influencerIds = influencers.map(inf => inf.influencerId);
      await wishlistApi.addToWishlist(influencerIds);
      await fetchWishlist();
      toast.success(`${influencers.length} item(s) added to wishlist`);
      if (onSuccess) onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add items to wishlist';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetchWishlist]);

  // Single influencer remove from wishlist
  const removeFromWishlist = useCallback(async (influencer: Influencer, onSuccess?: () => void) => {
    try {
      setLoadingStates(prev => ({ ...prev, [influencer.influencerId]: true }));
      setError(null);
      await wishlistApi.removeFromWishlist([influencer.influencerId]);
      await fetchWishlist();
      toast.success('Removed from wishlist');
      if (onSuccess) onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove from wishlist';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingStates(prev => ({ ...prev, [influencer.influencerId]: false }));
    }
  }, [fetchWishlist]);

  // Bulk remove from wishlist
  const removeMultipleFromWishlist = useCallback(async (influencers: Influencer[], onSuccess?: () => void) => {
    try {
      setLoading(true);
      setError(null);
      const influencerIds = influencers.map(inf => inf.influencerId);
      await wishlistApi.removeFromWishlist(influencerIds);
      await fetchWishlist();
      toast.success(`${influencers.length} item(s) removed from wishlist`);
      if (onSuccess) onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove items from wishlist';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetchWishlist]);

  return {
    wishlist,
    loading,
    error,
    loadingStates,
    fetchWishlist,
    addToWishlist,
    addMultipleToWishlist,
    removeFromWishlist,
    removeMultipleFromWishlist,
  };
};