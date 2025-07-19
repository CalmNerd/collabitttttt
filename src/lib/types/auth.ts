import { Influencer } from "@/types/influencer";

export interface User {
    id: number;
    username: string;
    email: string;
    role: 'user' | 'influencer' | 'brand';
    createdAt: string;
    updateAt: string;
    metaAccessToken?: string | null;
    linkedinAccessToken?: string | null;
    youtubeAccessToken?: string | null;
    youtubeRefreshToken?: string | null;
    metaRefreshToken?: string | null;
    hasCompletedOnboarding: boolean;
    profileView: number;    
    influencer?: Influencer;
    brand?: any;
}

export type UserRole = 'user' | 'influencer' | 'brand';

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupCredentials extends LoginCredentials {
    name: string;
    confirmPassword: string;
}

export interface AuthResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        user: User;
        token: string;
    };
}