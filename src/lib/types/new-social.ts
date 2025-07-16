export interface InfluencerProfileResponse {
    message: string;
    error: string;
    success: boolean;
    data: InfluencerData;
}

export interface InfluencerData {
    influencerId: number;
    fullName: string | null;
    bio: string | null;
    followerCount: number;
    niche: string[];
    socialMediaUrl: string | null;
    gender: string | null;
    age: number | null;
    profilePicture: string | null;
    coverImage: string | null;
    baseFare: number;
    phone: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    zipCode: string | null;
    countryCode: string | null;
    metaConnectionData: MetaConnectionData | null;
    category: string;
    user: UserData;
    collaborations: any[];
    isPurchased: boolean;
    isAddedToCart: boolean;
    isAddedToWishlist: boolean;
    youtubeData: YouTubeData;
    metaData: MetaData;
}

export interface MetaConnectionData {
    accounts: MetaAccount[];
    metaUserId: string;
    isConnected: boolean;
    lastUpdated: string;
    metaAccountId: string;
    metaAccessToken: string;
    instagramUsername: string;
    metaTokenExpiryDate: string;
    instagramBusinessAccountId: string;
    instagramProfilePictureUrl: string;
}

export interface MetaAccount {
    id: string;
    name: string;
    tasks: string[];
    category: string;
    access_token: string;
    category_list: { id: string; name: string }[];
}

export interface UserData {
    createdAt: string;
    updatedAt: string;
    id: number;
    username: string;
    email: string;
    role: string;
    metaAccessToken: string;
    linkedinAccessToken: string | null;
    youtubeAccessToken: string;
    youtubeRefreshToken: string;
    metaRefreshToken: string;
    hasCompletedOnboarding: boolean;
    profileView: string;
}

export interface YouTubeData {
    createdAt: string;
    updatedAt: string;
    id: number;
    channel: YouTubeChannel | null;
    analytics: YouTubeAnalytics;
    gender: GenderStats;
    ageGender: AgeGenderStats;
    geography: GeographyStats;
    topVideos: any | null;
    bottomVideos: any | null;
    engagementRate: number;
}

export interface YouTubeChannel {
    statistics: {
        viewCount: string;
        videoCount: string;
        subscriberCount: string;
        hiddenSubscriberCount: boolean;
    };
    snippet: {
        title: string;
        customUrl: string;
        localized: {
            title: string;
            description: string;
        };
        thumbnails: {
            high: Thumbnail;
            medium: Thumbnail;
            default: Thumbnail;
        };
        description: string;
        publishedAt: string;
    };
    brandingSettings: {
        image: { bannerExternalUrl: string };
        channel: { title: string };
    };
}

export interface Thumbnail {
    url: string;
    width: number;
    height: number;
}

export interface YouTubeAnalytics {
    cpm: number;
    likes: number;
    views: number;
    shares: number;
    comments: number;
    dislikes: number;
    grossRevenue: number;
    adImpressions: number;
    subscribersLost: number;
    estimatedRevenue: number;
    subscribersGained: number;
    estimatedAdRevenue: number;
    annotationCloseRate: number;
    averageViewDuration: number;
    averageViewPercentage: number;
    estimatedMinutesWatched: number;
    annotationClickThroughRate: number;
}

export interface GenderStats {
    rows: { value: number; gender: string }[];
    type: string;
}

export interface AgeGenderStats {
    rows: {
        male: number;
        female: number;
        ageGroup: string;
        genderUserSpecified?: number;
    }[];
    type: string;
}

export interface GeographyStats {
    rows: { value: number; country: string }[];
    type: string;
}

export interface MetaData {
    accountMetrics: {
        followersCount: number;
        mediaCount: number;
        username: string | null;
        profilePictureUrl: string | null;
    };
    engagementMetrics: {
        averageEngagementRate: string;
        totalEngagement: number;
        totalPosts: number;
    };
    recentMedia: any | null;
}
