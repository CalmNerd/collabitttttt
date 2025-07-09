import { useCallback, useState } from 'react';
import { API_ENDPOINTS } from '@/constants/endpoints';
import api from '@/lib/api/axios';
import { toast } from 'react-hot-toast';

export const useMetaAuth = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const initiateAuth = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get(API_ENDPOINTS.social.meta.auth);

            if (response.data.authUrl) {
                localStorage.setItem('meta_auth_pending', 'true');
                window.location.href = response.data.authUrl;
            } else {
                throw new Error('Failed to get authentication URL');
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
                toast.error(error.message);
            } else {
                setError('Failed to initiate Meta authentication');
                toast.error('Failed to initiate Meta authentication');
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleCallback = useCallback(async (code: string, state: string) => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await api.get(
                `${API_ENDPOINTS.social.meta.callback}?code=${code}&state=${state}`
            );

            return {
                success: response.data.success,
                message: response.data.message || response.data.error,
                data: response.data.data
            };
        } catch (error: any) {
            if (error.response?.data) {
                const errorMessage = error.response.data.message || error.response.data.error;
                throw new Error(errorMessage);
            }

            const errorMessage = error instanceof Error ? error.message : 'Failed to complete Meta authentication';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        isLoading,
        error,
        initiateAuth,
        handleCallback
    };
}; 