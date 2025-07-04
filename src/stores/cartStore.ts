import { create } from 'zustand';
import { Cart, Influencer, WishlistItem } from '@/types/influencer';

interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  wishlist: WishlistItem[];
}

interface CartStore extends CartState {
  setCart: (cart: Cart) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearCart: () => void;
  addToWishlist: (item: Influencer) => void;
  removeFromWishlist: (influencerId: number) => void;
  getWishlist: () => WishlistItem[];
}

export const useCartStore = create<CartStore>((set) => ({
  cart: null,
  loading: false,
  error: null,
  wishlist: [],

  setCart: (cart: Cart) => set({ cart }),
  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),
  clearCart: () => set({ cart: null, error: null }),

  addToWishlist: (item: Influencer) => {
    const wishlistItem: WishlistItem = {
      ...item,
      likedAt: new Date().toISOString()
    };

    // Save to localStorage
    const storedLikes = localStorage.getItem('likes');
    const currentLikes: WishlistItem[] = storedLikes ? JSON.parse(storedLikes) : [];
    const updatedLikes = [...currentLikes, wishlistItem];
    localStorage.setItem('likes', JSON.stringify(updatedLikes));

    set({ wishlist: updatedLikes });
    window.dispatchEvent(new Event('likesUpdate'));
  },

  removeFromWishlist: (influencerId: number) => {
    const storedLikes = localStorage.getItem('likes');
    if (storedLikes) {
      const currentLikes: WishlistItem[] = JSON.parse(storedLikes);
      const updatedLikes = currentLikes.filter(item => item.influencerId !== influencerId);
      localStorage.setItem('likes', JSON.stringify(updatedLikes));
      set({ wishlist: updatedLikes });
      window.dispatchEvent(new Event('likesUpdate'));
    }
  },

  getWishlist: () => {
    const storedLikes = localStorage.getItem('likes');
    const wishlist: WishlistItem[] = storedLikes ? JSON.parse(storedLikes) : [];
    set({ wishlist });
    return wishlist;
  }
}));
