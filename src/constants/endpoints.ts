export const API_ENDPOINTS = {
    auth: {
        login: '/auth/login',
        signup: '/auth/signup',
        logout: '/auth/logout',
        selectRole: '/auth/select-role',
    },
    influencers: {
        list: '/influencer',
        detail: (id: string) => `/influencer/${id}`,
        campaigns: '/influencer/campaigns',
        update: (id: string) => `/influencer/${id}`,
    },
    campaigns: {
        list: '/campaigns',
        create: '/campaigns',
        detail: (id: string) => `/campaigns/${id}`,
        update: (id: string) => `/campaigns/${id}`,
        apply: (id: string) => `/campaigns/${id}/apply`,
        applications: (id: string) => `/campaigns/${id}/applications`,
        applied: '/campaigns/applied',
        join: (campaignId: string, categoryId: string) => `/campaigns/${campaignId}/categories/${categoryId}/join`,
        brandCampaigns: '/campaigns?isBrand=true',
        applicants: (campaignId: string) => `/campaigns/${campaignId}/users`,
        updateApplicationStatus: (campaignId: string, categoryId: string, applicationId: string) => 
            `/campaigns/${campaignId}/categories/${categoryId}/${applicationId}`,
    },
    cart: {
        list: '/cart',
        add: '/cart',
        remove: (influencerId: number) => `/cart/${influencerId}`,
        checkout: '/cart/checkout'
    },
    wishlist: {
        list: '/wishlist',
        add: '/wishlist',
        remove: '/wishlist'
    },
    purchase: {
        recent: '/purchase/recent'
    },
    user: {
        me: '/user/me',
        updateOnboarding: '/user'
    },
    social: {
        youtube: {
            channel: '/social/youtube/channel',
            auth: '/social/youtube/auth',
            callback: '/social/youtube/callback'
        },
        meta: {
            auth: '/social/meta/auth',
            callback: '/social/meta/callback',
            metrics: '/social/instagram/metrics'
        }
    },
    upload: '/upload/',
    brands: {
        verify: '/brands'
    },
    messages: {
        users: '/messages/users',
        rooms: {
            detail: (roomId: string) => `/messages/rooms/${roomId}`,
            messages: (roomId: string) => `/messages/${roomId}`,
            update: (roomId: string) => `/messages/${roomId}`,
            delete: (roomId: string) => `/messages/${roomId}`,
        },
        message: {
            detail: (roomId: string, messageId: string) => `/messages/${roomId}/${messageId}`,
            update: (roomId: string, messageId: string) => `/messages/${roomId}/${messageId}`,
            delete: (roomId: string, messageId: string) => `/messages/${roomId}/${messageId}`,
        }
    }
} as const;