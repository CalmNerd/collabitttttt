import { useCallback } from 'react';
import { userApi } from '@/lib/api/user';
import { useUserStore } from '@/stores/userStore';

export const useUser = () => {
    const {
        userData,
        isLoading,
        error,
        setUserData,
        setLoading,
        setError,
        reset
    } = useUserStore();

    const fetchUserData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await userApi.getMe();
            
            if (response.success) {
                setUserData(response.data);
            } else {
                throw new Error(response.error || 'Failed to fetch user data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching user data');
            console.error('Error fetching user data:', err);
        } finally {
            setLoading(false);
        }
    }, [setLoading, setError, setUserData]);

    return {
        userData,
        isLoading,
        error,
        fetchUserData,
        reset
    };
}; 