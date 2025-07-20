import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

// Types based on your interface
interface GenderStats {
    rows: { value: number; gender: string }[];
    type: string;
}

interface GeographyStats {
    rows: { value: number; country: string }[];
    type: string;
}

interface AgeGenderStats {
    rows: {
        male: number;
        female: number;
        ageGroup: string;
        genderUserSpecified?: number;
    }[];
    type: string;
}

interface YouTubeData {
    gender: GenderStats;
    ageGender: AgeGenderStats;
    geography: GeographyStats;
}

interface MetaData {
    engagementMetrics: {
        averageEngagementRate: string;
        totalEngagement: number;
        totalPosts: number;
    };
}

interface DemographicChartsProps {
    youtubeData?: YouTubeData | null;
    metaData?: MetaData | null;
    city?: string | null;
}

// Define colors for different charts
const COLORS = {
    youtube: {
        city: '#F5C06A',
        age: '#96CEBD',
        gender: '#506569'
    },
    meta: {
        rate: '#8B5CF6',
        engagement: '#E879F9',
        posts: '#06B6D4'
    },
    inactive: '#D0D1D1'
};

const DemographicCharts: React.FC<DemographicChartsProps> = ({ youtubeData, metaData, city }) => {

    // Custom label component for center text
    const CenterLabel = ({ value, label, subLabel }: { value: number | string; label: string; subLabel?: string }) => (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-xs font-bold text-gray-700">{value}{typeof value === 'number' ? '%' : ''}</div>
            <div className="text-[7px] text-gray-500 text-center px-1">
                {subLabel || label}
            </div>
        </div>
    );

    // YouTube Data Processing Functions
    const getYouTubeCityData = () => {
        if (!youtubeData?.geography?.rows || youtubeData.geography.rows.length === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const totalViews = youtubeData.geography.rows.reduce((sum, row) => sum + row.value, 0);
        const topCountry = youtubeData.geography.rows[0];

        if (totalViews === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const percentage = Math.round((topCountry.value / totalViews) * 100);

        return [
            { name: topCountry.country, value: percentage, color: COLORS.youtube.city },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    const getYouTubeAgeData = () => {
        if (!youtubeData?.ageGender?.rows || youtubeData.ageGender.rows.length === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const ageGroups = youtubeData.ageGender.rows;
        const totalViewers = ageGroups.reduce((sum, group) =>
            sum + group.male + group.female + (group.genderUserSpecified || 0), 0
        );

        if (totalViewers === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        let dominantGroup = ageGroups[0];
        let maxViewers = dominantGroup.male + dominantGroup.female + (dominantGroup.genderUserSpecified || 0);

        ageGroups.forEach(group => {
            const viewers = group.male + group.female + (group.genderUserSpecified || 0);
            if (viewers > maxViewers) {
                maxViewers = viewers;
                dominantGroup = group;
            }
        });

        const percentage = Math.round((maxViewers / totalViewers) * 100);

        return [
            { name: dominantGroup.ageGroup, value: percentage, color: COLORS.youtube.age },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    const getYouTubeGenderData = () => {
        if (!youtubeData?.gender?.rows || youtubeData.gender.rows.length === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const totalViews = youtubeData.gender.rows.reduce((sum, row) => sum + row.value, 0);
        const dominantGender = youtubeData.gender.rows[0];

        if (totalViews === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const percentage = Math.round((dominantGender.value / totalViews) * 100);

        return [
            { name: dominantGender.gender, value: percentage, color: COLORS.youtube.gender },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    // Meta Data Processing Functions
    const getMetaEngagementRateData = () => {
        if (!metaData?.engagementMetrics) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const engagementRate = parseFloat(metaData.engagementMetrics.averageEngagementRate) || 0;
        const percentage = Math.min(Math.round(engagementRate), 100);

        return [
            { name: 'Rate', value: percentage, color: COLORS.meta.rate },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    const getMetaTotalEngagementData = () => {
        if (!metaData?.engagementMetrics) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const { totalEngagement, totalPosts } = metaData.engagementMetrics;
        if (totalPosts === 0 || totalEngagement === 0) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        // Calculate engagement per post and normalize to percentage (assuming 200 engagements per post = 100%)
        const engagementPerPost = totalEngagement / totalPosts;
        const percentage = Math.min(Math.round((engagementPerPost / 200) * 100), 100);

        return [
            { name: 'Total', value: percentage, color: COLORS.meta.engagement },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    const getMetaTotalPostsData = () => {
        if (!metaData?.engagementMetrics) {
            return [
                { name: 'No Data', value: 100, color: COLORS.inactive }
            ];
        }

        const { totalPosts } = metaData.engagementMetrics;
        if (totalPosts === 0) {
            return [
                { name: 'No Posts', value: 100, color: COLORS.inactive }
            ];
        }

        // Normalize posts to a percentage (assuming 500 posts = 100%)
        const percentage = Math.min(Math.round((totalPosts / 500) * 100), 100);

        return [
            { name: 'Posts', value: percentage, color: COLORS.meta.posts },
            { name: 'Others', value: 100 - percentage, color: COLORS.inactive }
        ];
    };

    // Render YouTube Charts
    if (youtubeData) {
        const cityData = getYouTubeCityData();
        const ageData = getYouTubeAgeData();
        const genderData = getYouTubeGenderData();

        return (
            <div className="flex justify-center items-center w-full max-w-2xl mx-auto">
                {/* City Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">City</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={cityData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {cityData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={cityData[0].value}
                            label={city || cityData[0].name}
                            subLabel={city || cityData[0].name}
                        />
                    </div>
                </div>

                {/* Age Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">Age</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={ageData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {ageData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={ageData[0].value}
                            label={ageData[0].name}
                        />
                    </div>
                </div>

                {/* Gender Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">Gender</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={genderData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {genderData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={genderData[0].value}
                            label={genderData[0].name}
                        />
                    </div>
                </div>
            </div>
        );
    }

    // Render Meta Charts
    if (metaData) {
        const engagementRateData = getMetaEngagementRateData();
        const totalEngagementData = getMetaTotalEngagementData();
        const totalPostsData = getMetaTotalPostsData();

        return (
            <div className="flex justify-center items-center gap-8 w-full max-w-2xl mx-auto p-6">
                {/* Engagement Rate Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">Engagement Rate</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={engagementRateData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {engagementRateData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={engagementRateData[0].value}
                            label="Rate"
                        />
                    </div>
                </div>

                {/* Total Engagement Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">Total Engagement</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={totalEngagementData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {totalEngagementData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={totalEngagementData[0].name === 'No Data' ? 'N/A' : totalEngagementData[0].value}
                            label="Total"
                        />
                    </div>
                </div>

                {/* Total Posts Chart */}
                <div className="flex flex-col items-center space-y-1">
                    <div className="text-gray-500 text-sm leading-none text-left w-full">Total Posts</div>
                    <div className="relative w-16 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={totalPostsData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={21}
                                    outerRadius={25}
                                    paddingAngle={0}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {totalPostsData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <CenterLabel
                            value={totalPostsData[0].name === 'No Posts' ? 'N/A' : totalPostsData[0].value}
                            label="Posts"
                        />
                    </div>
                </div>
            </div>
        );
    }

    // If no data is provided, show empty state
    return (
        <div className="flex justify-center items-center w-full max-w-2xl mx-auto p-6">
            <div className="text-center text-gray-500">
                <div className="text-lg mb-2">No Data Available</div>
                <div className="text-sm">Please provide either YouTube or Meta data to display charts</div>
            </div>
        </div>
    );
};

// Example usage with sample data
const Piechart = () => {
    const sampleYouTubeData: YouTubeData = {
        gender: {
            rows: [
                { value: 7300, gender: "male" },
                { value: 2700, gender: "female" }
            ],
            type: "gender"
        },
        ageGender: {
            rows: [
                { male: 3500, female: 1500, ageGroup: "25-34" },
                { male: 2800, female: 800, ageGroup: "18-24" },
                { male: 1000, female: 400, ageGroup: "35-44" }
            ],
            type: "ageGender"
        },
        geography: {
            rows: [
                { value: 7300, country: "India" },
                { value: 1500, country: "United States" },
                { value: 1200, country: "United Kingdom" }
            ],
            type: "geography"
        }
    };

    // const sampleMetaData: MetaData = {
    //     engagementMetrics: {
    //         averageEngagementRate: "4.2",
    //         totalEngagement: 15420,
    //         totalPosts: 245
    //     }
    // };

    return (
        // <div className="min-h-screen bg-gray-50 py-8">
        //     <div className="container mx-auto px-4 space-y-12">
        //         <h1 className="text-2xl font-bold text-center mb-8 text-gray-800">
        //             Influencer Analytics Dashboard
        //         </h1>

        //         {/* YouTube Data Example */}
        //         <div>
        //             <h2 className="text-xl font-semibold mb-4 text-center">YouTube Analytics</h2>
        //             <DemographicCharts youtubeData={sampleYouTubeData} city="Bangalore" />
        //         </div>

        //         {/* Meta Data Example */}
        //         <div>
        //             <h2 className="text-xl font-semibold mb-4 text-center">Meta Analytics</h2>
        //             <DemographicCharts metaData={sampleMetaData} />
        //         </div>

        //         {/* Empty State Example */}
        //         <div>
        //             <h2 className="text-xl font-semibold mb-4 text-center">No Data State</h2>
        //             <DemographicCharts />
        //         </div>
        //     </div>
        // </div>



        <DemographicCharts youtubeData={sampleYouTubeData} city="Bangalore" />

    );
};

export default Piechart;