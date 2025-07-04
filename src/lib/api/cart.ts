import api from './axios';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { ApiResponse, Cart, CheckoutData } from '@/types/cart';

export const cartApi = {
  getCart: async () => {
    const response = await api.get<ApiResponse<Cart>>(API_ENDPOINTS.cart.list);
    return response.data;
  },

  addToCart: async (influencerId: number) => {
    const response = await api.post<ApiResponse<Cart>>(
      API_ENDPOINTS.cart.add,
      { influencerIds: [influencerId] }
    );
    return response.data;
  },

  removeFromCart: async (influencerId: number) => {
    const response = await api.delete<ApiResponse<Cart>>(
      API_ENDPOINTS.cart.remove(influencerId)
    );
    return response.data;
  },

  checkout: async () => {
    const response = await api.post<ApiResponse<CheckoutData>>(  //checkout data or cart response
      API_ENDPOINTS.cart.checkout
    );
    return response.data;
  },
}; 