import { create } from 'zustand';

interface CartWishlistState {
  cartCount: number;
  wishlistCount: number;
  setCartCount: (count: number) => void;
  setWishlistCount: (count: number) => void;
  updateCounts: (cartCount: number, wishlistCount: number) => void;
}

export const useCartWishlistStore = create<CartWishlistState>((set) => ({
  cartCount: 0,
  wishlistCount: 0,
  setCartCount: (count) => set({ cartCount: count }),
  setWishlistCount: (count) => set({ wishlistCount: count }),
  updateCounts: (cartCount, wishlistCount) => set({ cartCount, wishlistCount }),
})); 