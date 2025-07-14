import { Influencer } from "@/types/influencer";

export interface YouTubeChannelStatistics {
    viewCount: string;
    videoCount: string;
    subscriberCount: string;
    hiddenSubscriberCount: boolean;
}

export interface YouTubeChannelSnippet {
    title: string;
    customUrl: string;
    description: string;
    publishedAt: string;
    thumbnails: {
        default: { url: string; width: number; height: number };
        medium: { url: string; width: number; height: number };
        high: { url: string; width: number; height: number };
    };
    localized: {
        title: string;
        description: string;
    };
}

export interface YouTubeChannelData {
    id: string;
    etag: string;
    kind: string;
    status: {
        isLinked: boolean;
        privacyStatus: string;
        longUploadsStatus: string;
        isChannelMonetizationEnabled: boolean;
    };
    snippet: YouTubeChannelSnippet;
    statistics: YouTubeChannelStatistics;
    topicDetails?: {
        topicIds: string[];
        topicCategories: string[];
    };
    contentDetails: {
        relatedPlaylists: {
            likes: string;
            uploads: string;
        };
    };
    brandingSettings: {
        image?: {
            bannerExternalUrl: string;
        };
        channel: {
            title: string;
        };
    };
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

export interface GenderData {
    rows: Array<{
        value: number;
        gender: string;
    }>;
    type: string;
}

export interface AgeGenderData {
    rows: Array<{
        male: number;
        female: number;
        ageGroup: string;
        genderUserSpecified?: number;
    }>;
    type: string;
}

export interface GeographyData {
    rows: Array<{
        value: number;
        country: string;
    }>;
    type: string;
}

export interface YouTubeVideo {
    id: string;
    title: string;
    status: string;
    duration: string;
    revenues: {
        cpm: number;
        grossRevenue: number;
        adImpressions: number;
        estimatedRevenue: number;
        estimatedAdRevenue: number;
    };
    likeCount: string;
    viewCount: string;
    thumbnails: {
        default: { url: string; width: number; height: number };
        medium: { url: string; width: number; height: number };
        high: { url: string; width: number; height: number };
        standard?: { url: string; width: number; height: number };
        maxres?: { url: string; width: number; height: number };
    };
    description: string;
    publishedAt: string;
    commentCount: string;
}

export interface YouTubeChannelResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        createdAt: string;
        updateAt: string;
        id: number;
        channel: YouTubeChannelData;
        analytics: YouTubeAnalytics;
        gender: GenderData;
        ageGender: AgeGenderData;
        geography: GeographyData;
        topVideos: YouTubeVideo[];
        bottomVideos: YouTubeVideo[];
        engagementRate: number;
    };
}

export interface Brand {
    createdAt: string;
    updatedAt: string;
    brandId: number;
    name: string;
    description: string;
    website: string;
    brandLogo: string | null;
    brandBanner: string | null;
    document1: string | null;
    document2: string | null;
    status: string;
}
export interface InstagramAccountMetrics {
    followersCount: number;
    mediaCount: number;
    username: string;
    profilePictureUrl: string;
}

export interface InstagramEngagementMetrics {
    averageEngagementRate: string;
    totalEngagement: number;
    totalPosts: number;
}

export interface InstagramMediaItem {
    id: string;
    caption: string;
    media_type: string;
    media_url: string;
    permalink: string;
    thumbnail_url?: string;
    timestamp: string;
    like_count: number;
    comments_count: number;
}

export interface InstagramMetricsData {
    accountMetrics: InstagramAccountMetrics;
    engagementMetrics: InstagramEngagementMetrics;
    recentMedia: InstagramMediaItem[];
}

export interface InstagramMetricsResponse {
    message: string;
    error: string;
    success: boolean;
    data: InstagramMetricsData;
}

export interface UserMeResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        createdAt: string;
        updateAt: string;
        id: number;
        username: string;
        email: string;
        role: string;
        metaAccessToken: string | null;
        linkedinAccessToken: string | null;
        youtubeAccessToken: string | null;
        youtubeRefreshToken: string | null;
        metaRefreshToken: string | null;
        influencer: Influencer| null;
        brand: Brand | null;
        profileView: number;
    };
} 