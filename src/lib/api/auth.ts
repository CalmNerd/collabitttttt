import api from './axios';
import { LoginCredentials, SignupCredentials, AuthResponse, UserRole } from '../types/auth';

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  signup: async (credentials: SignupCredentials): Promise<AuthResponse> => {
    const response = await api.post('/auth/signup', credentials);
    return response.data;
  },

  selectRole: async (role: UserRole): Promise<void> => {
    await api.post('/auth/select-role', { role });
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};