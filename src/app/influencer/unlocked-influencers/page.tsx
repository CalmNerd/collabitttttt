'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { unlockedApi } from '@/lib/api/unlocked';
import { Influencer } from '@/types/influencer';
import { InfluencerCard } from '@/components/shared/Unlocked-influencer/Unlocked';

const UnlockedInfluencersPage = () => {
    const router = useRouter();
    const [influencers, setInfluencers] = useState<Influencer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchInfluencers = async () => {
            try {
                const response = await unlockedApi.getRecentInfluencers();
                if (response.success && Array.isArray(response.data)) {
                    setInfluencers(response.data);
                } else {
                    setInfluencers([]);
                }
            } catch (err) {
                setError(`Failed to fetch influencers: ${err instanceof Error ? err.message : 'Unknown error'}`);
                setInfluencers([]);
            } finally {
                setLoading(false);
            }
        };

        fetchInfluencers();
    }, []);

    const handleBack = () => {
        router.back();
    };

    return (
        <div className='flex flex-col justify-start w-full max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='flex items-center gap-4 mb-6 mt-4 sm:mb-8'>
                <button
                    onClick={handleBack}
                    className='flex cursor-pointer items-center gap-2 text-[#F37321] hover:text-[#d65d0f] transition-colors'
                >
                    <ArrowLeft className='w-5 h-5' />
                    <span className='text-sm sm:text-base'>Back</span>
                </button>
                <h1 className='text-3xl sm:text-4xl md:text-5xl font-bold font-big-shoulder py-4 text-center w-full uppercase text-[#3A3A47]'>
                    All Unlocked Influencers
                </h1>
            </div>

            {loading ? (
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'>
                    {Array(8).fill(null).map((_, index) => (
                        <InfluencerCard key={index} influencer={{} as Influencer} isLoading={true} />
                    ))}
                </div>
            ) : error ? (
                <div className="text-center text-red-500 py-6 sm:py-8  text-sm sm:text-base">{error}</div>
            ) : influencers.length === 0 ? (
                <div className="text-center text-gray-500 py-6 sm:py-8  text-sm sm:text-base">
                    No unlocked influencers found.
                </div>
            ) : (
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mb-8'>
                    {influencers.map((influencer, index) => (
                        <InfluencerCard key={index} influencer={influencer} isLoading={false} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default UnlockedInfluencersPage; 