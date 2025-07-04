import { ApiResponse, WishlistResponse } from '@/types/wishlist';
import api from './axios';
import { API_ENDPOINTS } from '@/constants/endpoints';

export const wishlistApi = {
  getWishlist: async () => {
    const response = await api.get<ApiResponse<WishlistResponse[]>>(API_ENDPOINTS.wishlist.list);
    return response.data;
  },

  addToWishlist: async (influencerIds: number[]) => {
    const response = await api.post<ApiResponse<WishlistResponse>>(
      API_ENDPOINTS.wishlist.add,
      { influencerIds }
    );
    return response.data;
  },

  removeFromWishlist: async (influencerIds: number[]) => {
    const response = await api.delete<ApiResponse<WishlistResponse>>(
      API_ENDPOINTS.wishlist.remove,
      { data: { influencerIds } }
    );
    return response.data;
  }
}; 