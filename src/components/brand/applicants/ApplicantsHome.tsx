'use client'

import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation';
import { useApplicants } from '@/hooks/useApplicants';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { CampaignFilters, Campaign } from '@/lib/types/campaign';
import ApplicantsFilterModal from './ApplicantsFilterModal';
import Pagination from '@/components/shared/Marketplace/Pagination';
import { formatTimestamp } from '@/lib/utils';
// import { useCampaignStore } from '@/stores/campaignStore';

const CampaignCardSkeleton = () => (
    <div className="relative border bg-white h-40 w-full flex gap-4 p-1 rounded-sm animate-pulse">
        {/* Image skeleton - left side */}
        <div className="w-[40%] h-full bg-gray-200 rounded-sm"></div>
        
        {/* Content skeleton - right side */}
        <div className="w-[60%] h-full flex flex-col justify-between">
            {/* Top content */}
            <div className="w-full flex flex-col items-start gap-1">
                <div className="w-full">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-1"></div>
                </div>
                <div className="w-full">
                    <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
            </div>
            
            {/* Bottom content */}
            <div className="w-full flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
                    <div>
                        <div className="h-4 bg-gray-200 rounded w-20 mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
                </div>
            </div>
        </div>
    </div>
);

const defaultFilters: CampaignFilters = {
    page: 1,
    limit: 9,
};

const ApplicantsHome = () => {
    const router = useRouter();
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    // const setSelectedCampaign = useCampaignStore(state => state.setSelectedCampaign);
    const [loadingCampaignId, setLoadingCampaignId] = useState<number | null>(null);
    const [filters, setFilters] = useState<CampaignFilters>(defaultFilters);

    const {
        campaigns,
        loading,
        error,
        handleFilterChange,
        meta
    } = useApplicants({ filters });

    const handleCampaignClick = async (campaign: Campaign) => {
        try {
            setLoadingCampaignId(campaign.id);
            // setSelectedCampaign(campaign);
            router.push(`/brand/applicants/${campaign.id}`);
        } catch (error) {
            console.error('Navigation error:', error);
            setLoadingCampaignId(null);
        }
    };

    const currentRole = usePathname().split('/')[1];

    // Handle pagination
    const handlePageChange = async (page: number) => {
        const newFilters = {
            ...filters,
            page,
            limit: filters.limit || 10
        };
        setFilters(newFilters);
        await handleFilterChange(newFilters);
    };

    const handlePreviousPage = async () => {
        if (meta && meta.page > 1) {
            await handlePageChange(meta.page - 1);
        }
    };

    const handleNextPage = async () => {
        if (meta && meta.hasNextPage) {
            await handlePageChange(meta.page + 1);
        }
    };

    // Handle filter reset
    const handleFilterReset = async () => {
        const resetFilters = {
            ...defaultFilters,
            page: 1
        };
        setFilters(resetFilters);
        await handleFilterChange(resetFilters);
    };

    // Handle filter changes
    const handleFilterUpdate = async (newFilters: CampaignFilters) => {
        const updatedFilters = {
            ...defaultFilters,
            ...newFilters,
            page: 1 // Reset to first page when filters change
        };
        setFilters(updatedFilters);
        await handleFilterChange(updatedFilters);
    };

    // Handle search
    const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const newFilters = {
            ...filters,
            q: e.target.value,
            page: 1 // Reset to first page when searching
        };
        setFilters(newFilters);
        await handleFilterChange(newFilters);
    };

    // if (loading) {
    //     return (
    //         <div className='flex flex-col max-w-[90rem] w-full mx-auto px-8 py-5 justify-start items-start min-h-screen relative'>
    //             <div className='relative flex flex-col lg:flex-row w-full'>
    //                 <Link href={`/${currentRole}`} className="flex w-fit items-center gap-2 lg:absolute left-0 top-0 border border-gray-200 px-2 py-1 lg:px-4 lg:py-2">
    //                     <ChevronLeft className="w-5" />
    //                     Back
    //                 </Link>
    //                 <p className='text-center uppercase text-3xl md:text-5xl font-semibold font-big-shoulder w-full'>Your Campaigns</p>
    //             </div>
    //             <div className="w-full h-[80vh] flex items-center justify-center">
    //                 <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
    //             </div>
    //         </div>
    //     );
    // }

    return (
        <div className='flex flex-col max-w-[90rem] w-full mx-auto px-8 pt-5 pb-4 bg-[#E2E6EA] justify-start items-start min-h-[calc(100vh-100px)] relative'>
            <div className='relative flex flex-col lg:flex-row w-full'>
                <Link href={`/${currentRole}`} className="flex w-fit items-center gap-2 lg:absolute left-0 top-0 border border-gray-200 px-2 py-1 lg:px-4 lg:py-2">
                    <ChevronLeft className="w-5" />
                    Back
                </Link>
                <p className='text-center uppercase text-3xl md:text-5xl font-bold font-big-shoulder text-gray-700 w-full'>Your Campaigns</p>
            </div>

            {/* Search and Filter Section */}
            <div className="w-full mt-8 mb-20 mx-auto xl:px-10">
                <div className="flex flex-col sm:flex-row justify-between gap-4 w-full mb-6">
                    <div className='text-xl md:text-2xl font-medium text-left'>Select a Campaign</div>
                    <div className='flex flex-col sm:flex-row items-center gap-4 justify-end'>
                        <div className="flex-1 max-w-xs">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search campaigns..."
                                    value={filters.q || ''}
                                    onChange={handleSearch}
                                    className="w-full bg-white px-4 py-2 border border-[#F0F0F5] rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-transparent pl-10"
                                />
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="11" cy="11" r="8"></circle>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsFilterModalOpen(true)}
                            className="flex max-w-fit items-center gap-2 px-4 py-2 cursor-pointer text-gray-700 bg-white border border-[#F0F0F5] rounded-lg hover:bg-gray-50 relative"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="4" y1="21" x2="4" y2="14"></line>
                                <line x1="4" y1="10" x2="4" y2="3"></line>
                                <line x1="12" y1="21" x2="12" y2="12"></line>
                                <line x1="12" y1="8" x2="12" y2="3"></line>
                                <line x1="20" y1="21" x2="20" y2="16"></line>
                                <line x1="20" y1="12" x2="20" y2="3"></line>
                                <line x1="1" y1="14" x2="7" y2="14"></line>
                                <line x1="9" y1="8" x2="15" y2="8"></line>
                                <line x1="17" y1="16" x2="23" y2="16"></line>
                            </svg>
                            Filters
                            {filters.niche && filters.niche.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full"></span>
                            )}
                        </button>
                    </div>
                </div>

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
                ) : campaigns.length === 0 ? (
                    <div className="w-full text-center py-8">
                        <div className="mb-4">
                            <svg
                                className="mx-auto h-12 w-12 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No campaigns found</h3>
                        <p className="text-gray-500">Try adjusting your search or filter criteria</p>
                    </div>
                ) : (
                    // <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                    //     {campaigns.map((campaign) => (
                    //         <div
                    //             key={campaign.id}
                    //             onClick={() => !loadingCampaignId && handleCampaignClick(campaign)}
                    //             className={`bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 ease-in-out overflow-hidden relative ${loadingCampaignId === campaign.id ? 'cursor-wait pointer-events-none' : 'cursor-pointer'}`}
                    //         >
                    //             {loadingCampaignId === campaign.id && (
                    //                 <div
                    //                     className="absolute inset-0 flex items-center justify-center"
                    //                     style={{
                    //                         backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    //                         backdropFilter: 'blur(2px)',
                    //                         zIndex: 9999
                    //                     }}
                    //                 >
                    //                     <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent shadow-lg"></div>
                    //                 </div>
                    //             )}

                    //             {/* Card Header */}
                    //             <div className='relative'>
                    //                 <div className='relative h-32 w-full'>
                    //                     <img
                    //                         src={campaign.banner || '/campaign.png'}
                    //                         alt={campaign.name}
                    //                         className="w-full h-full object-cover"
                    //                         onError={(e) => {
                    //                             const target = e.target as HTMLImageElement;
                    //                             target.onerror = null;
                    //                             target.src = '/campaign.png';
                    //                         }}
                    //                     />
                    //                     <div className='absolute inset-0 bg-black/60 flex items-center p-4'>
                    //                         <div className='text-white'>
                    //                             <div className='text-lg font-medium capitalize'>{campaign.name}</div>
                    //                         </div>
                    //                     </div>
                    //                 </div>
                    //             </div>

                    //             {/* Card Content */}
                    //             <div className='p-6'>
                    //                 <p className='text-gray-600 text-sm mb-4 leading-relaxed'>{campaign.description}</p>

                    //                 {/* Tags */}
                    //                 <div className='mt-4 flex flex-wrap gap-2'>
                    //                     {campaign.niche.map((tag, index) => (
                    //                         <span key={index} className='bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full font-medium'>
                    //                             {tag}
                    //                         </span>
                    //                     ))}
                    //                 </div>

                    //                 {/* Payment Info */}
                    //                 <div className='mt-4 pt-4 border-t border-gray-100'>
                    //                     <div className='flex justify-between items-center text-sm'>
                    //                         <span className='text-gray-600 capitalize'>Type: {campaign.collaborationType}</span>
                    //                         <span className='font-medium text-gray-900'>
                    //                             {(() => {
                    //                                 if (campaign.influencerCategories.length === 0) return 'Free';
                    //                                 const minPayment = Math.min(...campaign.influencerCategories.map(cat => cat.minimumPayment));
                    //                                 const maxPayment = Math.max(...campaign.influencerCategories.map(cat => cat.maximumPayment));
                    //                                 return minPayment === 0 && maxPayment === 0 ? 'Free' : `₹${minPayment} - ₹${maxPayment}`;
                    //                             })()}
                    //                         </span>
                    //                     </div>
                    //                     <div className='mt-1 text-xs text-gray-500 capitalize'>
                    //                         Categories: {campaign.influencerCategories.map(cat => cat.type).join(', ')}
                    //                         {campaign.influencerCategories.some(cat => cat.negotiablePayment) && ' • Negotiable'}
                    //                     </div>
                    //                 </div>
                    //             </div>
                    //         </div>
                    //     ))}
                    // </div>
                    <div className='w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8'>
                        {campaigns.map((campaign) => (
                            <div key={campaign.id} className='relative border bg-white h-40 w-full flex gap-2 p-1 rounded-sm cursor-pointer' onClick={() => handleCampaignClick(campaign)}>
                                {loadingCampaignId === campaign.id && (
                                    <div
                                        className="absolute inset-0 flex items-center justify-center rounded-sm"
                                        style={{
                                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                            backdropFilter: 'blur(2px)',
                                            zIndex: 9999
                                        }}
                                    >
                                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent shadow-lg"></div>
                                    </div>
                                )}
                                <div className='w-[40%] h-full'>
                                    <img
                                        src={campaign.banner || campaign.user.brand.brandLogo || '/campaign.png'}
                                        alt={campaign.name}
                                        className="w-full h-full object-cover rounded-sm"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.onerror = null;
                                            target.src = '/campaign.png';
                                        }}
                                    />
                                </div>

                                <div className='w-[60%] h-full flex flex-col justify-between p-2'>
                                    <div className='w-full flex flex-col items-start gap-1'>
                                        <div className='w-full'>
                                            <div className='text-xl font-bold capitalize line-clamp-1'>{campaign.name}</div>
                                        </div>
                                        <div className='w-full'>
                                            <div className='text-sm text-black/60 font-medium capitalize line-clamp-2'>{campaign.description}</div>
                                        </div>
                                    </div>

                                    <div className='w-full flex items-center justify-between gap-2'>
                                        <div className='flex items-center gap-2'>
                                            <img src={campaign.user.brand.brandLogo || '/Profile/Profileshow.png'} alt={campaign.name} className='w-10 h-10 object-cover rounded-full shrink-0' />
                                            <div>
                                                <div className='text-black font-medium capitalize text-sm'>{campaign.user.brand.name || campaign.user.username}</div>
                                                <div className='text-black/60 text-xs'>@{campaign.user.username}</div>
                                            </div>
                                        </div>
                                        <div className='text-right'>
                                            <div className='text-sm font-medium text-black/60 capitalize'>{formatTimestamp(campaign.endDate)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                )}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
                <div className='w-fit mx-auto bg-white '>
                    <Pagination
                        currentPage={meta.page}
                        totalPages={meta.totalPages}
                        onPageChange={handlePageChange}
                        onPreviousPage={handlePreviousPage}
                        onNextPage={handleNextPage}
                    />
                </div>
            )}

            {/* Filter Modal */}
            <ApplicantsFilterModal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                onApply={handleFilterUpdate}
                onReset={handleFilterReset}
                currentFilters={filters}
            />
        </div>
    );
};

export default ApplicantsHome;