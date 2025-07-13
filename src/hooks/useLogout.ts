import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { performLogout } from '@/lib/utils/logout';

export const useLogout = () => {
  const router = useRouter();

  const logout = () => {
    try {
      // Show success message
      toast.success('Logged out successfully');
      
      // Perform logout (this will also redirect)
      performLogout();
      
      // Force reload to clear any cached states
      window.location.reload();
    } catch (error) {
      console.error('Error during logout:', error);
      toast.error('Error during logout. Please try again.');
    }
  };

  return { logout };
};
