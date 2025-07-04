import { User } from '@/lib/types/auth';
import { Influencer} from './influencer';

export interface WishlistResponse {
  id: string;
  createdAt: string;
  updatedAt: string;
  brand: null;
  addedByInfluencer: User | null;
  addedByAdmin: null;
  influencers: Influencer[];
}

export interface ApiResponse<T> {
  message: string;
  error: string;
  success: boolean;
  data: T;
} 