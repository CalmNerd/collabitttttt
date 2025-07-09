import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/lib/api/auth';
import { toast } from 'react-hot-toast';
import { SignInFormData, SignUpFormData } from '@/lib/utils/validators';
import { useUserStore } from '@/stores/userStore';
import { useUser } from './useUser';
import { UserMeResponse } from '@/lib/types/social';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAuth, logout: logoutStore, user, token, isAuthenticated } = useAuthStore();
  const { setUserData } = useUserStore();
  const { fetchUserData, userData } = useUser();
  const router = useRouter();

  const login = async (formData: SignInFormData) => {
    setLoading(true);
    setError(null);

    try {
      const loginResult = await authApi.login({ 
        email: formData.email, 
        password: formData.password 
      });
      
      if (loginResult.success && loginResult.data?.token && loginResult.data?.user) {
        // Successful login
        setAuth(loginResult.data.user, loginResult.data.token);

        await fetchUserData();
        setUserData(userData as UserMeResponse['data']);
        
        const role = loginResult.data.user.role || 'user';
        
        router.push(`/${role}/`);
        router.refresh();
        toast.success('Login successful!');
        
      } else {
        throw new Error(loginResult.error || 'Login failed');
      }
    } catch (loginError: any) {
      setError(loginError.response?.data?.message || 'Login failed');
      // toast.error(loginError.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const signup = async (formData: SignUpFormData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authApi.signup({ 
        name: formData.name, 
        email: formData.email, 
        password: formData.password, 
        confirmPassword: formData.confirmPassword 
      });
      
      if (response.success) {
        toast.success('Account created successfully! Please login.');
        router.push('/login');
      } else {
        throw new Error(response.error || 'Signup failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed');
      // toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutStore();
    toast.success('Logged out successfully');
    router.push('/login');
    router.refresh(); // Force refresh to clear any cached states
  };

  const clearError = () => setError(null);

  return { 
    login, 
    signup, 
    logout, 
    loading, 
    error, 
    clearError,
    user,
    token,
    isAuthenticated
  };
};