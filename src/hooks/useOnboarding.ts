import { useCallback } from 'react';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { OnboardingUpdateResponse } from '@/lib/types/brand';
import api from '@/lib/api/axios';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

export const useOnboarding = () => {
    const { updateUser } = useAuthStore();

    const completeOnboarding = useCallback(async () => {
        try {
            const response = await api.patch<OnboardingUpdateResponse>(
                API_ENDPOINTS.user.updateOnboarding,
                { hasCompletedOnboarding: true }
            );

            if (response.data.success) {
                // Update auth store with new user data but keep the token
                updateUser(response.data.data);
                
                // Redirect and refresh
                // router.push(`/${role}`);
                // router.refresh();
                return true;
            }
            throw new Error(response.data.error || 'Failed to complete onboarding');
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error('An error occurred while completing onboarding');
            }
            return false;
        }
    }, [updateUser]);

    return {
        completeOnboarding
    };
}; 