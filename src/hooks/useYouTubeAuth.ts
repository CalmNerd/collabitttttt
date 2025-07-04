import { useCallback, useState } from 'react';
import { API_ENDPOINTS } from '@/constants/endpoints';
import api from '@/lib/api/axios';
import { toast } from 'react-hot-toast';

export const useYouTubeAuth = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const initiateAuth = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get(API_ENDPOINTS.social.youtube.auth);

            if (response.data.authUrl) {
                localStorage.setItem('youtube_auth_pending', 'true');
                window.location.href = response.data.authUrl;
            } else {
                throw new Error('Failed to get authentication URL');
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
                toast.error(error.message);
            } else {
                setError('Failed to initiate YouTube authentication');
                toast.error('Failed to initiate YouTube authentication');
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
                `${API_ENDPOINTS.social.youtube.callback}?code=${code}&state=${state}`
            );

            localStorage.removeItem('youtube_auth_pending');

            return {
                success: response.data.success,
                message: response.data.message || response.data.error,
                data: response.data.data
            };
        } catch (error: any) {
            localStorage.removeItem('youtube_auth_pending');
            
            if (error.response?.data) {
                const errorMessage = error.response.data.message || error.response.data.error;
                
                if (errorMessage.includes('1,000 subscribers')) {
                    return {
                        success: false,
                        message: errorMessage,
                        data: null,
                        isSubscriberError: true
                    };
                }
                
                throw new Error(errorMessage);
            }

            const errorMessage = error instanceof Error ? error.message : 'Failed to complete YouTube authentication';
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