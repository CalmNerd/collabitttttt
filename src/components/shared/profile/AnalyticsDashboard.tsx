import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useSocial } from '@/hooks/useSocial';
import { YouTubeData } from '@/lib/types/new-social';

interface AnalyticsDashboardProps {
    youtubeData?: YouTubeData | null;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ youtubeData: propYoutubeData }) => {
    const { youtubeChannel } = useSocial();

    // Use prop data for influencer view, hook data for own profile view
    const activeYoutubeData = propYoutubeData || youtubeChannel;

    // Default empty data for charts when no YouTube data is available
    const defaultGenderData = [
        { name: 'Male', value: 0, color: '#F5C06A' },
        { name: 'Female', value: 0, color: '#2C3E42' },
        { name: 'Other', value: 0, color: '#96CEBD' }
    ];

    const defaultAgeData = [
        { age: '18-24', value: 0, isHighest: false },
        { age: '25-34', value: 0, isHighest: false },
        { age: '35-44', value: 0, isHighest: false },
        { age: '45-54', value: 0, isHighest: false },
        { age: '55-64', value: 0, isHighest: false },
        { age: '65+', value: 0, isHighest: false }
    ];

    const defaultCityData = [
        { city: 'No Data', value: 0 },
        { city: '', value: 0 },
        { city: '', value: 0 },
        { city: '', value: 0 },
        { city: '', value: 0 }
    ];

    const defaultPerformanceMetrics = [
        { label: 'Views per post', value: '0' },
        { label: 'Average comments to like ratio', value: '0' },
        { label: 'Average comments per post', value: '0' },
        { label: 'Average saves per post', value: '0' },
        { label: 'Average likes per Post', value: '0' }
    ];

    // Use actual data if available, otherwise use default data
    const genderData = activeYoutubeData ? activeYoutubeData.gender.rows.map(row => ({
        name: row.gender === 'genderUserSpecified' ? 'Other' : row.gender.charAt(0).toUpperCase() + row.gender.slice(1),
        value: row.value,
        color: row.gender === 'female' ? '#2C3E42' : row.gender === 'male' ? '#F5C06A' : '#96CEBD'
    })) : defaultGenderData;

    const ageData = activeYoutubeData ? activeYoutubeData.ageGender.rows.map(row => {
        const total = row.male + row.female + (row.genderUserSpecified || 0);
        return {
            age: row.ageGroup.replace('age', ''),
            value: total,
            isHighest: false
        };
    }) : defaultAgeData;

    // Find the highest value and set isHighest
    if (activeYoutubeData) {
        const maxValue = Math.max(...ageData.map(item => item.value));
        ageData.forEach(item => {
            item.isHighest = item.value === maxValue;
        });
    }

    const cityData = activeYoutubeData ? activeYoutubeData.geography.rows
        .sort((a, b) => b.value - a.value)
        .slice(0, 10)
        .map(row => ({
            city: row.country,
            value: row.value
        })) : defaultCityData;

    const performanceMetrics = activeYoutubeData && activeYoutubeData.channel ? [
        { 
            label: 'Views per post', 
            value: Math.round(activeYoutubeData.analytics.views / Number(activeYoutubeData.channel.statistics.videoCount)).toString() 
        },
        { 
            label: 'Average comments to like ratio', 
            value: (activeYoutubeData.analytics.comments / activeYoutubeData.analytics.likes).toFixed(2) 
        },
        { 
            label: 'Average comments per post', 
            value: (activeYoutubeData.analytics.comments / Number(activeYoutubeData.channel.statistics.videoCount)).toFixed(2) 
        },
        { 
            label: 'Average saves per post', 
            value: Math.round(activeYoutubeData.analytics.shares / Number(activeYoutubeData.channel.statistics.videoCount)).toString() 
        },
        { 
            label: 'Average likes per Post', 
            value: Math.round(activeYoutubeData.analytics.likes / Number(activeYoutubeData.channel.statistics.videoCount)).toString() 
        }
    ] : defaultPerformanceMetrics;

    const CustomPieChart = () => (
        <div className="relative w-64 h-64">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={genderData}
                        cx="50%"
                        cy="50%"
                        innerRadius={100}
                        outerRadius={120}
                        startAngle={90}
                        endAngle={450}
                        dataKey="value"
                    >
                        {genderData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                name={entry.name}
                            />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-6xl font-bold text-[#515162] font-['Big_Shoulders_Display'] uppercase">
                    {activeYoutubeData ? Math.round(genderData.reduce((max, current) => current.value > max.value ? current : max).value) : 0}%
                </div>
                <div className="text-lg text-[#696979] mt-2">{cityData[0]?.city || 'No Data'}</div>
            </div>
        </div>
    );

    const GenderLegend = () => (
        <div className="flex flex-col gap-5 ml-8">
            <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#F5C06A]"></div>
                <span className="text-[#6B6B6B] text-base font-normal">Male</span>
            </div>
            <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#2C3E42] border border-black"></div>
                <span className="text-[#6B6B6B] text-base font-normal">Female</span>
            </div>
            <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#96CEBD]"></div>
                <span className="text-[#6B6B6B] text-base font-normal">Other</span>
            </div>
        </div>
    );

    return (
        <div className="bg-white max-w-[90rem] mx-auto space-y-8">
            {/* Top Section - Gender and Age */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Audience Gender */}
                <div className="border border-[#506569] bg-white p-8 relative">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-[#2C3E42] uppercase mb-4">
                            Audience Gender
                        </h2>
                        <div className="flex items-center gap-4 mb-2">
                            <span className="text-4xl text-[#7A7B8E] uppercase">
                                {activeYoutubeData ? genderData.reduce((max, current) => current.value > max.value ? current : max).name : 'No Data'}
                            </span>
                            <span className="text-lg text-[#7A7B8E]">
                                {activeYoutubeData ? Math.round(genderData.reduce((max, current) => current.value > max.value ? current : max).value) : 0}%
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <CustomPieChart />
                        <GenderLegend />
                    </div>
                </div>

                {/* Audience Age */}
                <div className="border border-[#506569] bg-white p-8">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-[#2C3E42] uppercase mb-4">
                            Audience Age
                        </h2>
                        <div className="flex items-center gap-4 mb-2">
                            <span className="text-4xl text-[#7A7B8E] uppercase">{activeYoutubeData ? (ageData.find(d => d.isHighest)?.age || 'N/A') : 'No Data'}</span>
                            <span className="text-lg text-[#7A7B8E]">{activeYoutubeData ? Math.round(ageData.find(d => d.isHighest)?.value || 0) : 0}%</span>
                        </div>
                    </div>

                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ageData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                                <XAxis
                                    dataKey="age"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#454459', opacity: 0.5 }}
                                />
                                <YAxis hide />
                                <Bar
                                    dataKey="value"
                                    fill="#F37321"
                                    barSize={18}
                                    radius={[0, 0, 0, 0]}
                                    shape={(props: any) => {
                                        const { x, y, width, height, fill, payload } = props;
                                        const bgColor = payload.isHighest ? '#FFD0B1' : 'transparent';
                                        return (
                                            <g>
                                                {payload.isHighest && (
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
            </div>

            {/* City Split Section */}
            <div className="border border-[#506569] bg-white p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[#2C3E42] uppercase">
                        Country Split
                    </h2>
                    <div className="flex items-center gap-4">
                        <span className="text-4xl text-[#515162] uppercase">{cityData[0]?.city || 'No Data'}</span>
                        <span className="text-lg text-[#696979]">
                            {activeYoutubeData ? Math.round((cityData[0]?.value || 0) / activeYoutubeData.analytics.views * 100) : 0}%
                        </span>
                    </div>
                </div>

                <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={cityData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                            <XAxis
                                dataKey="city"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 14, fill: '#454459', opacity: 0.5 }}
                            />
                            <YAxis hide />
                            <Bar
                                dataKey="value"
                                fill="#506569"
                                barSize={18}
                                radius={[0, 0, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Performance Metrics */}
            <div className="mb-6 mt-12">
                <h2 className="text-2xl font-bold font-big-shoulder text-[#3A3A47] uppercase mb-6">
                    Average Post Performance
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {performanceMetrics.map((metric, index) => (
                        <div
                            key={index}
                            className="border border-[#506569] bg-white p-6"
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-bold text-[#3A3A47] uppercase">
                                    {metric.value}
                                </span>
                                <span className="text-sm text-[#3A3A47]">
                                    {metric.label}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;