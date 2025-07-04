import { create } from 'zustand';

interface BrandState {
    isLoading: boolean;
    error: string | null;
    verificationStep: number;
    uploadProgress: {
        logo: number;
        banner: number;
        doc1: number;
        doc2: number;
    };
}

interface BrandStore extends BrandState {
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setVerificationStep: (step: number) => void;
    setUploadProgress: (type: keyof BrandState['uploadProgress'], progress: number) => void;
    reset: () => void;
}

const initialState: BrandState = {
    isLoading: false,
    error: null,
    verificationStep: 1,
    uploadProgress: {
        logo: 0,
        banner: 0,
        doc1: 0,
        doc2: 0
    }
};

export const useBrandStore = create<BrandStore>((set) => ({
    ...initialState,
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    setVerificationStep: (step) => set({ verificationStep: step }),
    setUploadProgress: (type, progress) => 
        set((state) => ({
            uploadProgress: {
                ...state.uploadProgress,
                [type]: progress
            }
        })),
    reset: () => set(initialState)
})); 