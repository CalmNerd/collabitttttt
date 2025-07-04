import { useState } from 'react';
import { uploadApi } from '@/lib/api/upload';
import { UploadResponse } from '@/lib/types/upload';

export const useUpload = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [uploadedFile, setUploadedFile] = useState<UploadResponse['data'] | null>(null);

    const uploadFile = async (file: File) => {
        try {
            setIsUploading(true);
            setError(null);
            const response = await uploadApi.uploadFile(file);
            setUploadedFile(response.data);
            return response.data;
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || err.message || 'Upload failed';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    const reset = () => {
        setIsUploading(false);
        setError(null);
        setUploadedFile(null);
    };

    return {
        isUploading,
        error,
        uploadedFile,
        uploadFile,
        reset
    };
}; 