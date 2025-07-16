import { Influencer } from './influencer';

export interface Cart {
  data: {
    influencers: Influencer[];
  };
  influencers?: Influencer[]; //added for cart.tsx need to review
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CheckoutData {
  status: string;
  transactionId: string;
  amount: number;
  currency: string;
  timestamp?: string;
}

export interface CartResponse {
  message: string;
  error: string;
  success: boolean;
  data: CheckoutData;
}

export interface ApiResponse<T> {
  message: string;
  error: string;
  success: boolean;
  data: T;
} 