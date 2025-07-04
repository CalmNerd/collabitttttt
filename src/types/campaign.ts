// export interface User {
//   createdAt: string;
//   updateAt: string;
//   id: number;
//   username: string;
//   email: string;
//   role: string;
//   metaAccessToken: string | null;
//   linkedinAccessToken: string | null;
//   youtubeAccessToken: string | null;
//   youtubeRefreshToken: string | null;
//   metaRefreshToken: string | null;
// }

// export interface InfluencerCategory {
//   id: number;
//   name: string;
//   type: 'nano' | 'micro' | 'macro' | 'mega';
//   noOfInfluencers: number;
//   contentRequirements: Record<string, number>;
//   minimumPayment: number;
//   maximumPayment: number;
//   negotiablePayment: boolean;
// }

// export interface InfluencerJoin {
//   id: number;
//   status: string;
//   resumeLink: string | null;
//   portfolioLink: string | null;
//   createdAt: string;
//   updatedAt: string;
//   influencer: User;
//   category: InfluencerCategory;
// }

// export interface Campaign {
//   id: number;
//   name: string;
//   description: string;
//   banner: string | null;
//   startDate: string;
//   endDate: string;
//   niche: string[];
//   collaborationType: 'paid' | 'barter' | 'both';
//   user: User;
//   influencerCategories: InfluencerCategory[];
//   influencerJoins?: InfluencerJoin[];
//   createdAt: string;
//   updateAt: string;
// }

// export interface Meta {
//   total: number;
//   page: number;
//   limit: number;
//   totalPages: number;
//   hasNextPage: boolean;
//   hasPreviousPage: boolean;
//   nextPage: number | null;
//   previousPage: number | null;
// }

// export interface CampaignResponse {
//   message: string;
//   error: string;
//   success: boolean;
//   data: {
//     data: Campaign[];
//     meta: Meta;
//   };
// }

// export interface CampaignFilters {
//   status?: string;
//   dateRange?: string;
//   niche?: string;
//   page?: number;
//   limit?: number;
//   search?: string;
// } 