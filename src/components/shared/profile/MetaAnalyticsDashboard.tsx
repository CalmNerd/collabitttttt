import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useSocial } from '@/hooks/useSocial';
import Image from 'next/image';
import { formatNumber } from '@/lib/utils/validators';
import { Heart, MessageCircle } from 'lucide-react';
import { MetaData } from '@/lib/types/new-social';

interface MetaAnalyticsDashboardProps {
    metaData?: MetaData | null;
}

const MetaAnalyticsDashboard: React.FC<MetaAnalyticsDashboardProps> = ({ metaData: propMetaData }) => {
    const { instagramMetrics } = useSocial();

    // Use prop data for influencer view, hook data for own profile view
    const activeMetaData = propMetaData || instagramMetrics;

    // Default empty data when no Instagram metrics are available
    // const defaultAccountMetrics = {
    //     followersCount: 0,
    //     mediaCount: 0,
    //     username: 'No Data',
    //     profilePictureUrl: null
    // };

    const defaultEngagementMetrics = {
        averageEngagementRate: '0',
        totalEngagement: 0,
        totalPosts: 0
    };

    const defaultRecentMedia: any[] = [];

    const { engagementMetrics, recentMedia } = activeMetaData || {
        engagementMetrics: defaultEngagementMetrics,
        recentMedia: defaultRecentMedia
    };

    // Prepare engagement rate data for visualization
    const engagementData = [
        { name: 'Engagement Rate', value: parseFloat(engagementMetrics.averageEngagementRate), color: '#F37321' },
        { name: 'Remaining', value: 100 - parseFloat(engagementMetrics.averageEngagementRate), color: '#E5E7EB' }
    ];

    // Only use recent media data if it exists and is not null
    const hasRecentMedia = recentMedia && Array.isArray(recentMedia) && recentMedia.length > 0;

    // Prepare recent posts performance data - only if we have media data
    const recentPostsData = hasRecentMedia 
        ? recentMedia.slice(0, 5).map((media, index) => ({
            post: `Post ${index + 1}`,
            likes: media.like_count,
            comments: media.comments_count,
            engagement: media.like_count + media.comments_count
        }))
        : [];

    // Calculate average metrics - only if we have media data
    const avgLikes = hasRecentMedia ? 
        Math.round(recentMedia.reduce((sum, media) => sum + media.like_count, 0) / recentMedia.length) : 0;
    
    const avgComments = hasRecentMedia ? 
        Math.round(recentMedia.reduce((sum, media) => sum + media.comments_count, 0) / recentMedia.length) : 0;

    const CustomEngagementChart = () => (
        <div className="relative w-64 h-64">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={engagementData}
                        cx="50%"
                        cy="50%"
                        innerRadius={100}
                        outerRadius={120}
                        startAngle={90}
                        endAngle={450}
                        dataKey="value"
                    >
                        {engagementData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-6xl font-bold text-[#515162] font-['Big_Shoulders_Display'] uppercase">
                    {engagementMetrics.averageEngagementRate}%
                </div>
                <div className="text-lg text-[#696979] mt-2">Engagement</div>
            </div>
        </div>
    );

    return (
        <div className="bg-white max-w-[90rem] mx-auto space-y-8">

            {/* Engagement Rate Visualization */}
            <div className="border border-[#506569] bg-white p-8">
                <div className="mb-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-[#2C3E42] uppercase mb-4">
                        Audience Engagement
                    </h2>
                    <div className="flex items-center gap-4 mb-2">
                        <span className="text-4xl text-[#515162] uppercase">
                            {engagementMetrics.averageEngagementRate}%
                        </span>
                        <span className="text-lg text-[#696979]">
                            Average Rate
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-center">
                    <CustomEngagementChart />
                </div>
            </div>

            {/* Recent Posts Performance - Only show if we have media data */}
            {hasRecentMedia && (
                <div className="border border-[#506569] bg-white p-8">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-[#2C3E42] uppercase mb-4">
                            Content Performance
                        </h2>
                        <div className="flex items-center gap-4 mb-2">
                            <span className="text-4xl text-[#515162] uppercase">Top Posts</span>
                            <span className="text-lg text-[#696979]">
                                {Math.max(...recentPostsData.map(p => p.engagement))} engagement
                            </span>
                        </div>
                    </div>

                    <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={recentPostsData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                                <XAxis
                                    dataKey="post"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 14, fill: '#454459', opacity: 0.5 }}
                                />
                                <YAxis hide />
                                <Bar
                                    dataKey="engagement"
                                    fill="#F37321"
                                    barSize={18}
                                    radius={[0, 0, 0, 0]}
                                    shape={(props: any) => {
                                        const { x, y, width, height, fill, payload } = props;
                                        const isHighest = payload.engagement === Math.max(...recentPostsData.map(p => p.engagement));
                                        const bgColor = isHighest ? '#FFD0B1' : 'transparent';
                                        return (
                                            <g>
                                                {isHighest && (
                                                    <rect
                                                        x={x - 16}
                                                        y={y - 10}
                                                        width={50}
                                                        height={height + 20}
                                                        fill={bgColor}
                                                        opacity={0.3}
                                                    />
                                                )}
                                                <rect
                                                    x={x}
                                                    y={y}
                                                    width={width}
                                                    height={height}
                                                    fill={fill}
                                                />
                                            </g>
                                        );
                                    }}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Performance Metrics */}
            <div className="mb-6 mt-12">
                <h2 className="text-2xl font-bold font-big-shoulder text-[#3A3A47] uppercase mb-6">
                    Average Post Performance
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Only show likes and comments if we have media data */}
                    {hasRecentMedia && (
                        <>
                            <div className="border border-[#506569] bg-white p-6">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold text-[#3A3A47] uppercase">
                                        {formatNumber(avgLikes)}
                                    </span>
                                    <span className="text-sm text-[#3A3A47]">
                                        Average likes per post
                                    </span>
                                </div>
                            </div>

                            <div className="border border-[#506569] bg-white p-6">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold text-[#3A3A47] uppercase">
                                        {formatNumber(avgComments)}
                                    </span>
                                    <span className="text-sm text-[#3A3A47]">
                                        Average comments per post
                                    </span>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Always show total engagement since it comes from engagementMetrics */}
                    <div className="border border-[#506569] bg-white p-6">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-[#3A3A47] uppercase">
                                {formatNumber(Math.round(engagementMetrics.totalEngagement / engagementMetrics.totalPosts))}
                            </span>
                            <span className="text-sm text-[#3A3A47]">
                                Total engagement per post
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Media Grid - Only show if we have media data */}
            {hasRecentMedia && (
                <div className="border border-[#506569] bg-white p-8">
                    <h2 className="text-2xl font-bold text-[#2C3E42] uppercase mb-6">
                        Recent Posts
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recentMedia.slice(0, 6).map((media: any) => (
                            <div key={media.timestamp} className="border border-gray-200 rounded-lg overflow-hidden">
                                <div className="relative bg-black">
                                    {media.media_type === 'VIDEO' ? (
                                        <video
                                            controls
                                            className="w-full h-auto max-h-[500px] object-contain"
                                            poster={media.thumbnail_url}
                                            preload="metadata"
                                        >
                                            <source src={media.media_url} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        <div className="aspect-square relative">
                                            <Image
                                                src={media.thumbnail_url || media.media_url}
                                                alt="Instagram post"
                                                fill
                                                className="object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "/campaign.png";
                                                }}
                                            />
                                        </div>
                                    )}
                                    
                                    {/* Media type indicator */}
                                    <div className="absolute top-2 right-2">
                                        {media.media_type === 'VIDEO' ? (
                                            <div className="bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                                                VIDEO
                                            </div>
                                        ) : (
                                            <div className="bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                                                IMAGE
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                                        {media.caption?.slice(0, 100)}...
                                    </p>
                                    <div className="flex items-center justify-between text-sm text-gray-500">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1">
                                                <Heart className="w-4 h-4" />
                                                <span>{formatNumber(media.like_count)}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MessageCircle className="w-4 h-4" />
                                                <span>{formatNumber(media.comments_count)}</span>
                                            </div>
                                        </div>
                                        <span>{new Date(media.timestamp).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MetaAnalyticsDashboard; 