import { useAuthStore } from '@/stores/authStore';
import { useUserStore } from '@/stores/userStore';
import { useCampaignStore } from '@/stores/campaignStore';
import { useSocialStore } from '@/stores/socialStore';
import { useInfluencerCampaignStore } from '@/stores/influencerCampaignStore';
import { useBrandStore } from '@/stores/brandStore';
import { useViewInfluencerStore } from '@/stores/viewInfluencer';
import { useCartStore } from '@/stores/cartStore';
import { useChatStore } from '@/stores/chatStore';
import { useInfluencerStore } from '@/stores/influencer';
import { useCartWishlistStore } from '@/stores/cartWishlistStore';

export const performLogout = () => {
  try {
    // Clear auth state (this also clears cookies)
    useAuthStore.getState().logout();
    
    // Reset all stores
    useUserStore.getState().reset();
    useCampaignStore.getState().reset();
    useSocialStore.getState().reset();
    useInfluencerCampaignStore.getState().reset();
    useBrandStore.getState().reset();
    useViewInfluencerStore.getState().reset();
    useInfluencerStore.getState().clearFilters();
    
    // Clear cart and wishlist
    useCartStore.getState().clearCart();
    useCartWishlistStore.getState().setCartCount(0);
    useCartWishlistStore.getState().setWishlistCount(0);
    
    // Clear chat state
    useChatStore.getState().setRooms([]);
    useChatStore.getState().setCurrentRoom(null);
    useChatStore.getState().setMessages([]);
    
    // Clear localStorage items
    if (typeof window !== 'undefined') {
      localStorage.removeItem('likes');
      localStorage.removeItem('youtube_auth_pending');
      localStorage.removeItem('meta_auth_pending');
      localStorage.removeItem('auth-storage');
      localStorage.removeItem('user-storage');
      localStorage.removeItem('cart-wishlist-storage');
    }
    
    // Navigate to login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('Error during logout:', error);
    // Fallback - at least clear auth and redirect
    useAuthStore.getState().logout();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }
}; 