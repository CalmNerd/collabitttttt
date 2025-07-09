import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserMeResponse } from '@/lib/types/social';

interface UserState {
    userData: UserMeResponse['data'] | null;
    isLoading: boolean;
    error: string | null;
}

interface UserStore extends UserState {
    setUserData: (data: UserMeResponse['data']) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: UserState = {
    userData: null,
    isLoading: false,
    error: null,
};

export const useUserStore = create<UserStore>()(
    persist(
        (set) => ({
            ...initialState,
            setUserData: (data) => set({ userData: data }),
            setLoading: (loading) => set({ isLoading: loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        {
            name: 'user-storage',
            partialize: (state) => ({ userData: state.userData }), // only persist userData
        }
    )
); 