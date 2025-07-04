'use client'
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import InfiniteScroll from 'react-infinite-scroll-component';
import UploadModal from './UploadModal';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useInfluencerMatcher } from '@/hooks/useInfluencerMatcher';
import { Campaign, CampaignFilters } from '@/lib/types/campaign';
import { usePathname } from 'next/navigation'; 
import JoinCampaignsFilterModal from './JoinCampaignsFilterModal';

// Enum for campaign application status
enum ApplicationStatus {
  ELIGIBLE = 'eligible',
  ALREADY_APPLIED = 'already_applied',
  NOT_ELIGIBLE = 'not_eligible'
}

// Utility function to validate and sanitize image URLs
const getValidImageUrl = (url: string | null | undefined, fallback: string = '/campaign.png'): string => {
  // Handle null, undefined, or empty strings
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return fallback;
  }

  // Trim whitespace
  const trimmedUrl = url.trim();

  // Check if it's a valid URL
  try {
    // If it starts with http or https, validate as absolute URL
    if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
      new URL(trimmedUrl);
      return trimmedUrl;
    }

    // If it starts with /, it's a relative path (valid for Next.js)
    if (trimmedUrl.startsWith('/')) {
      return trimmedUrl;
    }

    // If it's not a valid URL or relative path, return fallback
    return fallback;
  } catch (error) {
    // If URL construction fails, return fallback
    console.warn('Invalid image URL:', url, error);
    return fallback;
  }
};

const getCampaignApplicationStatus = (campaignData: Campaign | null, userCategory: string | null): ApplicationStatus => {
  // If campaign data is not available, return not eligible
  if (!campaignData) {
    return ApplicationStatus.NOT_ELIGIBLE;
  }

  // If user has already applied, return already applied
  if (campaignData.hasApplied) {
    return ApplicationStatus.ALREADY_APPLIED;
  }

  // If user category is not available, return not eligible
  if (!userCategory) {
    return ApplicationStatus.NOT_ELIGIBLE;
  }

  // If no influencer categories, return not eligible
  if (!campaignData.influencerCategories || !Array.isArray(campaignData.influencerCategories)) {
    return ApplicationStatus.NOT_ELIGIBLE;
  }

  // Check if any of the campaign's influencerCategories match the user's category
  const isEligible = campaignData.influencerCategories.some(
    (category) => category.type.toLowerCase() === userCategory.toLowerCase()
  );

  return isEligible ? ApplicationStatus.ELIGIBLE : ApplicationStatus.NOT_ELIGIBLE;
};

const formatTimeAgo = (dateString: string): string => {
  const now = new Date();
  const createdAt = new Date(dateString);
  const diffInMilliseconds = now.getTime() - createdAt.getTime();
  const diffInHours = Math.round(diffInMilliseconds / (1000 * 60 * 60));

  if (diffInHours < 1) {
    return 'Just now';
  } else if (diffInHours === 1) {
    return '1 hr ago';
  } else if (diffInHours < 24) {
    return `${diffInHours} hrs ago`;
  } else if (diffInHours < 48) {
    return 'Yesterday';
  } else {
    const days = Math.floor(diffInHours / 24);
    return `${days} days ago`;
  }
};

const defaultFilters: CampaignFilters = {
  page: 1,
  limit: 10
};

const JoinCampaigns = () => {
  const [showDetails, setShowDetails] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [filters, setFilters] = useState<CampaignFilters>({
    orderBy: 'startDate',
    orderDirection: 'DESC',
    status: 'ongoing'
  });

  const {
    campaigns,
    meta,
    isLoading: campaignsLoading,
    error: campaignsError,
    loadMoreCampaigns,
    handleFilterChange
  } = useCampaigns();
  const { calculateProfileMatch, isLoading: userLoading, userData } = useInfluencerMatcher();
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];

  // Separate loading state for infinite scroll
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Update filters when search changes
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFilters = { ...filters, search: e.target.value };
    setFilters(newFilters);
    handleFilterChange(newFilters);
  };

  // Handle filter changes
  const handleFilterUpdate = (newFilters: CampaignFilters) => {
    setFilters(newFilters);
    handleFilterChange(newFilters);
  };

  // Handle filter reset
  const handleFilterReset = () => {
    setFilters(defaultFilters);
    handleFilterChange(defaultFilters);
  };

  // Wrapper for loadMoreCampaigns to handle loading state
  const handleLoadMore = async () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      await loadMoreCampaigns();
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Set the first campaign as selected by default for large screens
  useEffect(() => {
    if (campaigns && campaigns.length > 0 && !selectedCampaign) {
      setSelectedCampaign(campaigns[0]);
    }
  }, [campaigns, selectedCampaign]);

  if (campaignsLoading && !selectedCampaign && !userLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (campaignsError) return <div className="w-full h-screen flex items-center justify-center">Error: {campaignsError}</div>;

  const handleCampaignClick = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    // Only show details on mobile when a campaign is clicked
    setShowDetails(window.innerWidth < 1024);
  };

  const handleBack = () => {
    setShowDetails(false);
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleApplicationSuccess = () => {
    if (selectedCampaign) {
      const updatedSelectedCampaign = { ...selectedCampaign, hasApplied: true };
      setSelectedCampaign(updatedSelectedCampaign);
    }
  };

  const renderCampaignCard = (campaign: Campaign, index: number) => {
    // Safety check for campaign data
    if (!campaign || !campaign.id) {
      return null;
    }

    const matchPercentage = calculateProfileMatch(campaign.niche || []);

    return (
      <div
        key={`${campaign.id}-${index}`}
        className={`flex flex-row justify-between gap-x-3 items-start py-3 w-full border-b cursor-pointer border-[#F0F0F5] px-2 sm:px-5 transition-all duration-200 delay-100 ease-out hover:bg-[#F0F0F5] ${selectedCampaign?.id === campaign.id ? 'bg-[#F0F0F5]' : ''}`}
        onClick={() => handleCampaignClick(campaign)}
      >
        <div className='flex justify-start items-center gap-x-2 sm:gap-x-3'>
          <Image
            src={getValidImageUrl(campaign.banner)}
            alt={campaign.name || 'Campaign'}
            width={48}
            height={48}
            className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-full"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = '/campaign.png';
            }}
          />
          <div className='flex flex-col justify-start'>
            <div className='flex items-center gap-2'>
              <p className=' font-semibold text-base sm:text-lg line-clamp-1'>{campaign.name || 'Unnamed Campaign'}</p>
            </div>
            <p className='text-[#279C9C] text-xs sm:text-sm  py-2 font-medium'>{matchPercentage}% Match For Your Profile</p>
          </div>
        </div>
        <div>
          <p className='text-[#515162]  text-xs sm:text-sm whitespace-nowrap'>
            {campaign.createdAt ? formatTimeAgo(campaign.createdAt) : 'Recently'}
          </p>
        </div>
      </div>
    );
  };

  // Get user category from store
  const userCategory = userData?.influencer?.category || null;

  // Get application status for selected campaign
  const applicationStatus = selectedCampaign ?
    getCampaignApplicationStatus(selectedCampaign, userCategory) :
    ApplicationStatus.NOT_ELIGIBLE;

  // Render application button based on status
  const renderApplicationButton = () => {
    if (currentRole !== 'influencer') return null;

    switch (applicationStatus) {
      case ApplicationStatus.ELIGIBLE:
        return (
          <button
            onClick={() => setIsModalOpen(true)}
            className='w-full sm:w-auto bg-gradient-to-l from-[#F37321] via-[#2B3D41] to-[#263235] text-sm font-medium px-4 sm:px-6 py-2.5  flex items-center justify-center gap-2 text-white hover:opacity-90 transition-opacity'
          >
            <Image src='/Profile/SVV.svg' width={20} height={20} className='w-4 sm:w-5' alt="Send CV" />
            Send CV
          </button>
        );

      case ApplicationStatus.ALREADY_APPLIED:
        return (
          <button
            disabled
            className='w-full sm:w-auto bg-green-500 text-sm font-medium px-4 sm:px-6 py-2.5  flex items-center justify-center gap-2 text-white cursor-not-allowed'
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Applied
          </button>
        );

      case ApplicationStatus.NOT_ELIGIBLE:
        return (
          <button
            disabled
            className='w-full sm:w-auto bg-gray-400 text-sm font-medium px-4 sm:px-6 py-2.5  flex items-center justify-center gap-2 text-white cursor-not-allowed'
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18.364 18.364A9 9 0 1 1 5.636 5.636a9 9 0 0 1 12.728 12.728zM12 8v4m0 4h.01" />
            </svg>
            Not Eligible
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <div className='flex flex-col lg:flex-row w-full gap-4 sm:gap-6 justify-start max-h-screen overflow-hidden bg-white'>
      {/* Campaign List - Hidden on mobile when details are shown */}
      <div className={`flex flex-col no-scrollbar justify-start w-full lg:w-2/5 items-start gap-y-4 sm:gap-y-5 px-3 sm:px-5 pt-4 sm:pt-6 h-[calc(100vh-5rem)] ${showDetails ? 'hidden lg:flex' : 'flex'}`}
        style={{ minHeight: 0 }}
      >
        <h1 className='uppercase text-2xl sm:text-4xl lg:text-5xl font-semibold font-big-shoulder tracking-wide'>New Campaigns</h1>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search campaigns..."
                value={filters.search || ''}
                onChange={handleSearch}
                className="w-full px-4 py-2 border border-[#F0F0F5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent pl-10"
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
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-[#F0F0F5] rounded-lg hover:bg-gray-50"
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
          </button>
        </div>

        {/* Infinite Scroll Container */}
        <div id="campaign-list" className='w-full flex-1 overflow-y-auto hide-scrollbar'>
          <InfiniteScroll
            dataLength={campaigns.length}
            next={handleLoadMore}
            hasMore={meta?.hasNextPage || false}
            loader={
              isLoadingMore ? (
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#279C9C]"></div>
                  <span className="ml-2 text-[#515162] text-sm">Loading more campaigns...</span>
                </div>
              ) : null
            }
            endMessage={
              <div className="text-center py-4 text-[#515162] text-sm">
                No more campaigns to load.
              </div>
            }
            scrollableTarget="campaign-list"
          >
            {campaigns.map((campaign, index) => renderCampaignCard(campaign, index))}
          </InfiniteScroll>
        </div>
      </div>

      {/* Campaign Details - Always shown on large screens, full screen on mobile when selected */}
      {selectedCampaign && (
        <div
          className={`flex flex-col gap-4 w-full lg:w-3/5 p-3 sm:p-4 h-[calc(100vh-5rem)] min-h-0 lg:border-l border-[#000] ${showDetails ? 'flex' : 'hidden lg:flex'}`}
          style={{ minHeight: 0 }}
        >
          {/* Back Button - Only visible on mobile */}
          <button
            onClick={handleBack}
            className='lg:hidden flex items-center gap-2 text-[#515162] font-medium mb-2'
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Campaigns
          </button>

          {/* Details Scrollable Area */}
          <div className='flex-1 min-h-0 overflow-y-auto hide-scrollbar space-y-4'>
            {/* Campaign Header */}
            <div className='w-full bg-[#FFF7EA] p-3 sm:p-5 border-l-2 border-b-2 border border-[#2C3E42]'>
              <div className='flex flex-col sm:flex-row justify-between gap-4 items-start w-full'>
                <div className='flex items-center gap-3 w-full sm:w-auto'>
                  <Image
                    src={getValidImageUrl(selectedCampaign?.banner)}
                    alt={selectedCampaign?.name || 'Campaign'}
                    width={56}
                    height={56}
                    className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-full"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/campaign.png';
                    }}
                  />
                  <div className='flex flex-col flex-grow'>
                    <h2 className=' font-semibold text-lg sm:text-xl'>{selectedCampaign?.name || 'Campaign Name'}</h2>
                    <p className='text-[#515162] text-sm '>@ {selectedCampaign?.user?.username || 'Brand'}</p>
                    <p className='text-[#279C9C] text-sm  font-medium'>98% Match For Your Profile</p>
                  </div>
                </div>
                {renderApplicationButton()}
              </div>

              {/* Description*/}
              <div className='mt-6 space-y-2 w-full'>
                <p className='text-sm  text-[#6B6B6B]'>Description</p>
                <p className=' text-sm sm:text-base leading-relaxed max-w-full break-words'>{selectedCampaign?.description || 'No description available'}</p>
              </div>

              <hr className='my-6 border-[#D3D4DD]' />

              {/* Campaign Details */}
              <div className='grid sm:grid-cols-2 gap-4 sm:gap-6'>

                <div>
                  <p className=' font-medium text-sm text-[#6B6B6B]'>Influencer Category</p>
                  <div className='flex flex-wrap gap-2'>
                    {selectedCampaign?.influencerCategories?.length > 0 ? (
                      selectedCampaign?.influencerCategories?.map((category, index) => (
                        <p key={index} className='text-base sm:text-lg text-[#000] capitalize  mt-1'>{category.type}</p>
                      ))
                    ) : (
                      <p className='text-base sm:text-lg text-[#000] capitalize  mt-1'>All</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className=' text-sm text-[#6B6B6B] font-medium'>Campaign Duration</p>
                  <p className='text-base sm:text-lg text-[#000]  mt-1'>
                    {selectedCampaign?.startDate ? formatDate(selectedCampaign.startDate) : 'TBD'} to {selectedCampaign?.endDate ? formatDate(selectedCampaign.endDate) : 'TBD'}
                  </p>
                </div>
                <div className='flex col-span-2 flex-col gap-2 mt-2 '>
                  <p className=' font-medium text-sm text-[#6B6B6B]'>Niche</p>
                  <div className='gap-2 flex flex-wrap'>
                    {selectedCampaign?.niche?.length > 0 ? (
                      selectedCampaign?.niche?.map((tag, index) => (
                        <span key={index} className='px-3 py-1 border border-black text-sm'>
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className='px-3 py-1 border border-black text-sm'>
                        Any
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Payment and Content Type Cards */}
            <div className='grid sm:grid-cols-2 gap-4'>
              {/* Payment Card */}
              <div className='bg-[#279C9C]/20 border-l-2 border-b-2 border border-black p-4 sm:p-5 '>
                <h3 className='text-xl sm:text-2xl font-medium mb-4 '>Payment</h3>
                <div className='grid grid-cols-1 gap-4 '>
                  <div>
                    <p className='text-sm text-[#6B6B6B] font-medium '>Type of Collaboration</p>
                    <p className='text-base sm:text-lg capitalize mt-1 '>{selectedCampaign?.collaborationType || 'Not specified'}</p>
                  </div>
                  {selectedCampaign?.influencerCategories && selectedCampaign?.influencerCategories?.length > 0 && (
                    <>
                      <div>
                        <p className='text-sm text-[#6B6B6B] font-medium '>Payment Range</p>
                        <p className='text-base sm:text-lg mt-1 '>
                          ₹{selectedCampaign?.influencerCategories[0]?.minimumPayment?.toLocaleString() || '0'} - ₹{selectedCampaign?.influencerCategories[0]?.maximumPayment?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div>
                        <p className='text-sm text-[#6B6B6B] font-medium '>Negotiability</p>
                        <p className='text-base sm:text-lg mt-1 '>
                          {selectedCampaign?.influencerCategories[0]?.negotiablePayment ? 'Negotiable' : 'Non-Negotiable'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Content Type Card */}
              <div className='bg-[#AC71F0]/20 border-l-2 border-b-2 border border-black p-4 sm:p-5 '>
                <h3 className='text-xl sm:text-2xl font-medium mb-4 '>Content</h3>
                {selectedCampaign?.influencerCategories?.[0]?.contentRequirements &&
                  Object.keys(selectedCampaign?.influencerCategories[0]?.contentRequirements).length > 0 ? (
                  <div className="border border-gray-500 rounded">
                    <div className="flex">
                      <div className="flex-1 px-3.5 py-4 border-b border-gray-400">
                        <span className="text-sm text-gray-500 font-normal">Content Type</span>
                      </div>
                      <div className="w-px bg-gray-400"></div>
                      <div className="flex-1 px-3.5 py-4 border-b border-gray-400">
                        <span className="text-sm text-gray-500 font-normal">Number</span>
                      </div>
                    </div>
                    <div className="flex flex-col">
                      {Object.entries(selectedCampaign.influencerCategories[0].contentRequirements).map(([type, count], index, arr) => (
                        <div key={type} className={`flex ${index !== arr.length - 1 ? 'border-b border-gray-400' : ''}`}>
                          <div className="flex-1 px-3 py-2.5">
                            <span className="text-slate-700 font-normal">{type}</span>
                          </div>
                          <div className="w-px bg-gray-400"></div>
                          <div className="flex-1 px-3 py-2.5">
                            <span className="text-slate-700 font-normal">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="px-3 py-2.5">
                    <span className="text-slate-700 font-normal">None</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      <JoinCampaignsFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleFilterUpdate}
        onReset={handleFilterReset}
        currentFilters={filters}
      />

      {/* Upload Modal */}
      {selectedCampaign && (
        <UploadModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          campaignTitle={selectedCampaign.name}
          description={selectedCampaign.description}
          paymentRange={selectedCampaign.influencerCategories[0] ? {
            min: selectedCampaign.influencerCategories[0].minimumPayment,
            max: selectedCampaign.influencerCategories[0].maximumPayment
          } : null}
          campaignId={selectedCampaign.id.toString()}
          campaignData={selectedCampaign}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  );
};

export default JoinCampaigns;