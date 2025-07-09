export interface BrandVerificationData {
    name: string;
    description: string;
    website: string;
    document1: string;
    document2: string | null;
    brandLogo: string;
    brandBanner: string;
}

export interface BrandVerificationResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        id: number;
        name: string;
        description: string;
        website: string;
        document1: string;
        document2: string;
        brandLogo: string;
        brandBanner: string;
        createdAt: string;
        updatedAt: string;
    };
}

export interface UploadResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        url: string;
    };
}

export interface OnboardingUpdateResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        hasCompletedOnboarding: boolean;
    };
} 