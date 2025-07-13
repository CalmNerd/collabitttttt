import { toast } from 'react-hot-toast';
import { performLogout } from '@/lib/utils/logout';

export const useLogout = () => {

    const logout = () => {
        try {
            // Perform logout (this will also redirect)
            performLogout();

            // Show success message
            toast.success('Logged out successfully');

            // Force reload to clear any cached states
            window.location.reload();
        } catch (error) {
            console.error('Error during logout:', error);
            toast.error('Error during logout. Please try again.');
        }
    };

    return { logout };
};
