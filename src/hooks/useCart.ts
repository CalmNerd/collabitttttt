import { useState, useCallback } from 'react';
import { useCartStore } from '@/stores/cartStore';
import { cartApi } from '@/lib/api/cart';
import { Cart, CheckoutData } from '@/types/cart';
import { toast } from 'react-hot-toast';
import { Influencer } from '@/types/influencer';
import { useCartWishlistStore } from '@/stores/cartWishlistStore';

export const useCart = () => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [isFetchingCart, setIsFetchingCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isRemovingBulk, setIsRemovingBulk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addToWishlist, removeFromWishlist, getWishlist } = useCartStore();

  const fetchCart = useCallback(async () => {
    try {
      setIsFetchingCart(true);
      setError(null);
      const response = await cartApi.getCart();
      setCart(response.data);
      
      // Update cart count in store
      const influencers = response.data?.influencers || response.data?.data?.influencers || [];
      const cartCount = influencers.length;
      useCartWishlistStore.getState().setCartCount(cartCount);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cart';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsFetchingCart(false);
    }
  }, []);

  const addToCart = useCallback(async (influencerId: number): Promise<void> => {
    try {
      setLoading(prev => ({ ...prev, [influencerId]: true }));
      setError(null);
      await cartApi.addToCart(influencerId);
      await fetchCart();
      toast.success('Added to cart');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add to cart';
      setError(errorMessage);
      toast.error(errorMessage);
      // Re-throw the error so calling components can handle it
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, [influencerId]: false }));
    }
  }, [fetchCart]);

  const removeFromCart = useCallback(async (influencerId: number): Promise<void> => {
    try {
      setLoading(prev => ({ ...prev, [influencerId]: true }));
      setError(null);
      await cartApi.removeFromCart(influencerId);
      await fetchCart();
      toast.success('Removed from cart');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove from cart';
      setError(errorMessage);
      toast.error(errorMessage);
      // Re-throw the error so calling components can handle it
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, [influencerId]: false }));
    }
  }, [fetchCart]);

  // Bulk remove from cart
  const removeMultipleFromCart = useCallback(async (influencerIds: number[]): Promise<void> => {
    try {
      setIsRemovingBulk(true);
      setError(null);
      // API doesn't support bulk delete for now, if accept then modify cartApi.removeFromCart to accept array
      await Promise.all(influencerIds.map(id => cartApi.removeFromCart(id)));
      await fetchCart();
      toast.success(`${influencerIds.length} item(s) removed from cart`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove items from cart';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsRemovingBulk(false);
    }
  }, [fetchCart]);

  const checkout = useCallback(async (): Promise<CheckoutData> => {
    try {
      setIsCheckingOut(true);
      setError(null);
      const response = await cartApi.checkout();
      await fetchCart();
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Checkout failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsCheckingOut(false);
    }
  }, [fetchCart]);

  const moveToWishlist = useCallback((item: Influencer) => {
    addToWishlist(item);
    toast.success('Added to wishlist');
  }, [addToWishlist]);

  return {
    cart,
    loading,
    isFetchingCart,
    isCheckingOut,
    isRemovingBulk,
    error,
    fetchCart,
    addToCart,
    removeFromCart,
    removeMultipleFromCart,
    checkout,
    moveToWishlist,
    addToWishlist,
    removeFromWishlist,
    getWishlist
  };
};