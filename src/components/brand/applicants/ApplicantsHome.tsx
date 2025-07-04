'use client'

import React from 'react'
import { usePathname, useRouter } from 'next/navigation';
import { useApplicants } from '@/hooks/useApplicants';
import Link from 'next/link';
import Image from 'next/image';

const CampaignCardSkeleton = () => (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden animate-pulse">
        <div className="bg-gray-200 h-16 w-full"></div>
        <div className="p-6">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
            <div className="flex flex-wrap gap-2 mt-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-6 bg-gray-200 rounded-full w-20"></div>
                ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
            </div>
        </div>
    </div>
);

const ApplicantsHome = () => {
    const router = useRouter();
    const {
        campaigns,
        loading,
        error,
    } = useApplicants();

    const handleCampaignClick = (campaign: any) => {
        router.push(`/brand/applicants/${campaign.id}`);
    };

    const currentRole = usePathname().split('/')[1];

    return (
        <div className='flex flex-col max-w-7xl w-full mx-auto px-8 py-5 justify-start items-start'>

            <div className='relative flex flex-col lg:flex-row w-full'>
                <Link href={`/${currentRole}`} className="flex w-fit items-center gap-2 lg:absolute left-0 top-0 border border-gray-200 px-2 py-1 lg:px-4 lg:py-2">
                    <Image src="/LeftIcons.svg" className="w-5" alt="back" width={20} height={20} />
                    Back
                </Link>
                <p className='text-center uppercase text-3xl md:text-5xl font-semibold font-big-shoulder w-full'>Applicants</p>
            </div>

            {/* Campaigns Section */}
            <div className='w-full mt-8'>
                <h2 className='text-xl md:text-2xl font-medium mb-6 '>Select a Campaign</h2>
                {loading ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {[...Array(6)].map((_, i) => (
                            <CampaignCardSkeleton key={i} />
                        ))}
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                        {error}
                    </div>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {campaigns.map((campaign) => (
                            <div
                                key={campaign.id}
                                onClick={() => handleCampaignClick(campaign)}
                                className='bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-300 ease-in-out overflow-hidden'
                            >
                                {/* Card Header */}
                                <div className='relative'>
                                    <div className='relative h-32 w-full'>
                                        <img
                                            src={campaign.banner || '/campaign.png'}
                                            alt={campaign.name}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.src = '/campaign.png';
                                            }}
                                        />
                                        <div className='absolute inset-0 bg-black/60 flex items-center p-4'>
                                            <div className='text-white'>
                                                <div className='text-lg font-medium capitalize '>{campaign.name}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Content */}
                                <div className='p-6'>
                                    <p className='text-gray-600 text-sm mb-4 leading-relaxed '>{campaign.description}</p>

                                    {/* Tags */}
                                    <div className='mt-4 flex flex-wrap gap-2'>
                                        {campaign.niche.map((tag, index) => (
                                            <span key={index} className='bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full font-medium '>
                                                {tag}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Payment Info */}
                                    <div className='mt-4 pt-4 border-t border-gray-100'>
                                        <div className='flex justify-between items-center text-sm'>
                                            <span className='text-gray-600 capitalize '>Type: {campaign.collaborationType}</span>
                                            <span className='font-medium text-gray-900 '>
                                                {(() => {
                                                    if (campaign.influencerCategories.length === 0) return 'Free';
                                                    const minPayment = Math.min(...campaign.influencerCategories.map(cat => cat.minimumPayment));
                                                    const maxPayment = Math.max(...campaign.influencerCategories.map(cat => cat.maximumPayment));
                                                    return minPayment === 0 && maxPayment === 0 ? 'Free' : `₹${minPayment} - ₹${maxPayment}`;
                                                })()}
                                            </span>
                                        </div>
                                        <div className='mt-1 text-xs text-gray-500  capitalize'>
                                            Categories: {campaign.influencerCategories.map(cat => cat.type).join(', ')}
                                            {campaign.influencerCategories.some(cat => cat.negotiablePayment) && ' • Negotiable'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApplicantsHome;