import { useCallback } from 'react';
import { brandApi } from '@/lib/api/brand';
import { useBrandStore } from '@/stores/brandStore';
import { BrandVerificationData } from '@/lib/types/brand';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

export const useBrand = () => {
    const router = useRouter();
    const {
        isLoading,
        error,
        verificationStep,
        uploadProgress,
        setLoading,
        setError,
        setVerificationStep,
        setUploadProgress,
        reset
    } = useBrandStore();
    const { user } = useAuthStore();
    const role = user?.role;

    const uploadFile = useCallback(async (file: File, type: keyof typeof uploadProgress) => {
        try {
            setError(null);
            const response = await brandApi.uploadFile(file);
            if (response.success) {
                setUploadProgress(type, 100);
                return response.data.url;
            }
            throw new Error(response.error || 'Failed to upload file');
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
                throw error;
            }
            setError('An error occurred while uploading file');
            throw new Error('An error occurred while uploading file');
        }
    }, [setError, setUploadProgress]);

    const verifyBrand = useCallback(async (data: BrandVerificationData) => {
        try {
            setLoading(true);
            setError(null);
            setVerificationStep(1);

            const response = await brandApi.verifyBrand(data);
            
            if (response.success) {
                setVerificationStep(2);
                toast.success('Brand verification submitted successfully!');
                router.push(`/${role}`);
            } else {
                throw new Error(response.error || 'Failed to verify brand');
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
                throw error;
            }
            setError('An error occurred while verifying brand');
            throw new Error('An error occurred while verifying brand');
        } finally {
            setLoading(false);
        }
    }, [setLoading, setError, setVerificationStep, router, role]);

    return {
        isLoading,
        error,
        verificationStep,
        uploadProgress,
        uploadFile,
        verifyBrand,
        reset
    };
}; 