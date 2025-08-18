'use client'
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import InfiniteScroll from 'react-infinite-scroll-component';
import UploadModal from './UploadModal';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useInfluencerMatcher } from '@/hooks/useInfluencerMatcher';
import { Campaign, CampaignFilters } from '@/lib/types/campaign';
import { usePathname, useSearchParams } from 'next/navigation';
import JoinCampaignsFilterModal from './JoinCampaignsFilterModal';
import { campaignApi } from '@/lib/api/campaigns';
import { getCampaignStatus } from '@/lib/utils';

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
  limit: 10,
  orderBy: 'endDate',
  orderDirection: 'ASC',
  status: 'ongoing'

};

const JoinCampaigns = () => {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get('selected');
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];

  const [showDetails, setShowDetails] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [filters, setFilters] = useState<CampaignFilters>({
    orderBy: 'endDate',
    orderDirection: 'ASC',
    status: 'ongoing',
    ...(currentRole === 'brand' && { isBrand: 'false' })
  });

  // Add loading state for search/filter operations
  const [isSearchFilterLoading, setIsSearchFilterLoading] = useState(false);

  // Add search debounce timeout ref
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track when a search/filter operation was initiated
  const [searchFilterInitiated, setSearchFilterInitiated] = useState(false);

  const {
    campaigns,
    meta,
    isLoading: campaignsLoading,
    error: campaignsError,
    loadMoreCampaigns,
    handleFilterChange,
    updateCampaignApplication
  } = useCampaigns({
    orderBy: 'endDate',
    orderDirection: 'ASC',
    status: 'ongoing',
    ...(currentRole === 'brand' && { isBrand: 'false' })
  });
  const { calculateProfileMatch, userData } = useInfluencerMatcher();

  // Separate loading state for infinite scroll
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Add a state to track if initial campaign has been loaded
  const [initialCampaignLoaded, setInitialCampaignLoaded] = useState(false);

  // Add a state to track if campaign was selected from sessionStorage or URL params
  const [isStatePassedCampaign, setIsStatePassedCampaign] = useState(false);

  // Add a state to track campaigns fetched from API that should be added to the list
  const [apiFetchedCampaigns, setApiFetchedCampaigns] = useState<Campaign[]>([]);

  // Add a state to track if the selected campaign was fetched from API
  const [isApiFetchedCampaign, setIsApiFetchedCampaign] = useState(false);

  // Add a state to track if we're currently fetching a campaign
  const [isFetchingCampaign, setIsFetchingCampaign] = useState(false);

  // Effect to clear search/filter loading when campaigns data updates
  useEffect(() => {
    // Only clear loading if we initiated a search/filter and the API call is complete
    if (isSearchFilterLoading && searchFilterInitiated && !campaignsLoading) {
      // Small delay to ensure the campaigns array has been updated
      setTimeout(() => {
        setIsSearchFilterLoading(false);
        setSearchFilterInitiated(false);

        // Always select first campaign from new results (or null if no results)
        if (campaigns.length > 0) {
          setSelectedCampaign(campaigns[0]);
          setIsStatePassedCampaign(false);
          setIsApiFetchedCampaign(false);
          setApiFetchedCampaigns([]); // Clear API fetched campaigns when using store campaigns
        } else {
          setSelectedCampaign(null);
        }
      }, 100);
    }
  }, [campaigns, campaignsLoading, isSearchFilterLoading, searchFilterInitiated]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Initial campaign selection effect - handles campaign selection from URL params or sessionStorage
  useEffect(() => {
    // Only run this effect if we haven't loaded the initial campaign yet
    if (initialCampaignLoaded) return;

    console.log('Initial campaign selection effect running:', { selectedId, campaignsLength: campaigns.length, initialCampaignLoaded });

    // First check sessionStorage (for campaigns passed from other pages)
    // const storedCampaign = sessionStorage.getItem('selectedCampaign');
    // console.log('storedCampaign', storedCampaign);
    // if (storedCampaign) {
    //   try {
    //     const campaign = JSON.parse(storedCampaign);
    //     setSelectedCampaign(campaign);
    //     setIsStatePassedCampaign(true);
    //     sessionStorage.removeItem('selectedCampaign');
    //     setInitialCampaignLoaded(true);
    //     return;
    //   } catch (error) {
    //     console.error('Error parsing stored campaign:', error);
    //   }
    // }

    // If we have a selected ID from URL params
    if (selectedId) {
      console.log('Selected ID found:', selectedId);

      // First check if the campaign exists in the current campaigns list (store)
      if (campaigns.length > 0) {
        const campaign = campaigns.find(c => c.id.toString() === selectedId);
        if (campaign) {
          console.log('Campaign found in store:', campaign.id);
          setSelectedCampaign(campaign);
          setIsStatePassedCampaign(true);
          setIsApiFetchedCampaign(false);
          setInitialCampaignLoaded(true);
          return;
        }
      }

      // If not found in campaigns list, fetch it directly from API
      const fetchCampaign = async () => {
        // Prevent multiple API calls
        if (isFetchingCampaign) {
          console.log('Already fetching campaign, skipping...');
          return;
        }

        console.log('Fetching campaign from API:', selectedId);
        setIsFetchingCampaign(true);

        try {
          const response = await campaignApi.getCampaignDetails(selectedId);
          console.log('API Response:', response);
          console.log('Response data:', response.data);
          console.log('Response data.data:', response.data?.data);

          let fetchedCampaign: Campaign | null = null;

          // Handle different possible response structures
          if (response.data?.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
            // Structure: { data: { data: [campaign] } }
            fetchedCampaign = response.data.data[0];
          } else if (response.data?.data && typeof response.data.data === 'object' && !Array.isArray(response.data.data) && 'id' in response.data.data) {
            // Structure: { data: { data: campaign } }
            const campaignData = response.data.data as any;
            if (campaignData.id && campaignData.name) {
              fetchedCampaign = campaignData as Campaign;
            }
          } else if (response.data && typeof response.data === 'object' && !Array.isArray(response.data) && 'id' in response.data) {
            // Structure: { data: campaign }
            const campaignData = response.data as any;
            if (campaignData.id && campaignData.name) {
              fetchedCampaign = campaignData as Campaign;
            }
          }

          if (fetchedCampaign) {
            console.log('Campaign fetched from API:', fetchedCampaign.id);
            console.log('Setting campaign state with:', fetchedCampaign);

            // Check if this campaign exists in the store and use store's version if available
            const storeCampaign = campaigns.find(c => c.id === fetchedCampaign.id);
            const hasApplied = storeCampaign?.hasApplied || fetchedCampaign.hasApplied || false;
            const campaignWithAppliedStatus = { ...fetchedCampaign, hasApplied };

            setSelectedCampaign(campaignWithAppliedStatus);
            setIsStatePassedCampaign(true);
            setIsApiFetchedCampaign(true);
            setInitialCampaignLoaded(true);
            // Add the fetched campaign to the apiFetchedCampaigns state
            setApiFetchedCampaigns([campaignWithAppliedStatus]);

            console.log('State should be updated now');
            return;
          } else {
            console.log('No campaign data found in response. Response structure:', {
              hasData: !!response.data,
              dataType: typeof response.data,
              hasDataData: !!response.data?.data,
              dataDataType: typeof response.data?.data,
              isArray: Array.isArray(response.data?.data),
              arrayLength: Array.isArray(response.data?.data) ? response.data.data.length : 'N/A'
            });
          }
        } catch (error) {
          console.error('Error fetching campaign by ID:', error);
          // If fetch fails, fall back to first campaign from list
          if (campaigns.length > 0) {
            setSelectedCampaign(campaigns[0]);
            setIsStatePassedCampaign(false);
            setIsApiFetchedCampaign(false);
            setInitialCampaignLoaded(true);
          }
        } finally {
          setIsFetchingCampaign(false);
        }
      };
      fetchCampaign();
      return;
    }

    // If no selected ID, use first campaign from list as default
    if (campaigns.length > 0 && !selectedCampaign) {
      console.log('No selected ID, using first campaign from list');
      setSelectedCampaign(campaigns[0]);
      setIsStatePassedCampaign(false);
      setIsApiFetchedCampaign(false);
      setInitialCampaignLoaded(true);
    }
  }, [campaigns, selectedId, initialCampaignLoaded]); // Removed selectedCampaign from dependencies

  // Secondary effect to handle when campaigns are loaded and we have a selectedId
  // This ensures that if a campaign wasn't found initially but appears later in the store
  useEffect(() => {
    // Only run if we have a selectedId but haven't found the campaign yet
    if (!selectedId || initialCampaignLoaded || selectedCampaign) return;

    console.log('Secondary effect running to check for campaign in store');

    // Check if the selected campaign is now in the campaigns list
    if (campaigns.length > 0) {
      const campaign = campaigns.find(c => c.id.toString() === selectedId);
      if (campaign) {
        console.log('Campaign found in store in secondary effect:', campaign.id);
        setSelectedCampaign(campaign);
        setIsStatePassedCampaign(true);
        setIsApiFetchedCampaign(false);
        setInitialCampaignLoaded(true);
        setApiFetchedCampaigns([]); // Clear API fetched campaigns when found in store
      }
    }
  }, [campaigns, selectedId, initialCampaignLoaded, selectedCampaign]);

  // Debug effect to track campaign list state and help with troubleshooting
  useEffect(() => {
    console.log('Campaign list state:', {
      campaignsLength: campaigns.length,
      apiFetchedCampaignsLength: apiFetchedCampaigns.length,
      selectedCampaignId: selectedCampaign?.id,
      isStatePassedCampaign,
      isApiFetchedCampaign,
      isFetchingCampaign,
      apiFetchedCampaigns: apiFetchedCampaigns.map(c => c.id)
    });
  }, [campaigns, apiFetchedCampaigns, selectedCampaign, isStatePassedCampaign, isApiFetchedCampaign, isFetchingCampaign]);

  // Campaign click handler - handles user clicks on campaigns from the list
  const handleCampaignClick = (campaign: Campaign) => {
    // Only show details on mobile when a campaign is clicked
    setShowDetails(window.innerWidth < 1024);

    // Check if this campaign is from API fetched campaigns
    const isFromApiFetched = apiFetchedCampaigns.some(c => c.id === campaign.id);

    // Update the selected campaign and mark it as user-selected (not from URL/sessionStorage)
    setSelectedCampaign(campaign);
    setIsStatePassedCampaign(false);
    setIsApiFetchedCampaign(isFromApiFetched);
  };

  // Search handler with debouncing - updates filters and triggers API call
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchValue = e.target.value;
    const newFilters = { ...filters, search: searchValue };
    setFilters(newFilters);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set loading state and clear selected campaign immediately for UI feedback
    setIsSearchFilterLoading(true);
    setSelectedCampaign(null);
    setIsStatePassedCampaign(false);
    setIsApiFetchedCampaign(false);
    setApiFetchedCampaigns([]); // Clear API fetched campaigns

    // For empty search, make immediate API call, otherwise debounce
    if (searchValue.trim() === '') {
      setSearchFilterInitiated(true);
      handleFilterChange(newFilters);
    } else {
      // Debounce the actual API call for non-empty search
      searchTimeoutRef.current = setTimeout(() => {
        setSearchFilterInitiated(true);
        handleFilterChange(newFilters);
      }, 300); // 300ms delay
    }
  };

  // Filter update handler - applies new filters and triggers API call
  const handleFilterUpdate = (newFilters: CampaignFilters) => {
    setFilters(newFilters);

    // Set loading state and clear selected campaign
    setIsSearchFilterLoading(true);
    setSearchFilterInitiated(true);
    setSelectedCampaign(null);
    setIsStatePassedCampaign(false);
    setIsApiFetchedCampaign(false);
    setApiFetchedCampaigns([]); // Clear API fetched campaigns

    handleFilterChange(newFilters);
  };

  // Filter reset handler - resets to default filters and triggers API call
  const handleFilterReset = () => {
    const resetFilters = {
      ...defaultFilters,
      ...(currentRole === 'brand' && { isBrand: 'false' })
    };

    setFilters(resetFilters);

    // Set loading state and clear selected campaign
    setIsSearchFilterLoading(true);
    setSearchFilterInitiated(true);
    setSelectedCampaign(null);
    setIsStatePassedCampaign(false);
    setIsApiFetchedCampaign(false);
    setApiFetchedCampaigns([]); // Clear API fetched campaigns

    handleFilterChange(resetFilters);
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

  // if (campaignsLoading) {
  //   return (
  //     <div className="w-full h-screen flex items-center justify-center">
  //       <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#279C9C]"></div>
  //     </div>
  //   );
  // }

  if (campaignsError) {
    return (
      <div className="w-full h-screen flex items-center justify-center text-red-500">
        Error: {campaignsError}
      </div>
    );
  }

  const handleBack = () => {
    setShowDetails(false);
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleApplicationSuccess = () => {
    if (selectedCampaign) {
      // Update apply status in the global store
      updateCampaignApplication(selectedCampaign.id, true);

      // Update the local selectedCampaign
      const updatedSelectedCampaign = { ...selectedCampaign, hasApplied: true };
      setSelectedCampaign(updatedSelectedCampaign);

      // If this campaign was fetched from API (not in store), update it in apiFetchedCampaigns
      if (isApiFetchedCampaign && apiFetchedCampaigns.length > 0) {
        const updatedApiFetchedCampaigns = apiFetchedCampaigns.map(campaign =>
          campaign.id === selectedCampaign.id
            ? { ...campaign, hasApplied: true }
            : campaign
        );
        setApiFetchedCampaigns(updatedApiFetchedCampaigns);
      }

      // If this campaign was passed from state (sessionStorage), update it in the state
      if (isStatePassedCampaign && !isApiFetchedCampaign) {
        // The campaign is already updated in selectedCampaign state
        // This will persist as long as the component is mounted
      }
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
        <div className='flex flex-col justify-start items-start gap-y-2.5'>
          <div className='flex flex-row justify-start items-center gap-x-2 sm:gap-x-3'>
            <Image
              src={getValidImageUrl(campaign.banner)}
              alt={campaign.name || 'Campaign'}
              width={48}
              height={48}
              className="w-10 h-10 sm:w-16 sm:h-16 object-cover rounded-full"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/campaign.png';
              }}
            />
            <div className='flex flex-col justify-start'>
              <div className='flex items-center'>
                <p className=' font-bold uppercase text-base sm:text-2xl line-clamp-1 text-[#3A3A47]'>{campaign.name || 'Unnamed Campaign'}</p>
              </div>
              <p className='text-gray-600 text-sm sm:text-lg line-clamp-1'>@{campaign.user.username || 'Brand'}</p>
            </div>
          </div>
          <div className='text-[#279C9C] ml-12 sm:ml-15 text-xs sm:text-sm'>{matchPercentage}% Match For Your Profile</div>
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

    // Check campaign status first
    if (selectedCampaign?.startDate && selectedCampaign?.endDate) {
      const campaignStatus = getCampaignStatus(selectedCampaign.startDate, selectedCampaign.endDate);

      // If campaign is past, show closed button regardless of other conditions
      if (campaignStatus === 'Past') {
        return (
          <button
            disabled
            className='w-full sm:w-auto bg-[#BF4D18] text-sm font-medium px-4 sm:px-6 py-2.5 flex items-center justify-center gap-2 text-white cursor-not-allowed'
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
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
            Closed
          </button>
        );
      }
    }

    // For ongoing and upcoming campaigns, check application status
    switch (applicationStatus) {
      case ApplicationStatus.ELIGIBLE:
        return (
          <button
            onClick={() => setIsModalOpen(true)}
            className='w-full cursor-pointer sm:w-auto bg-gradient-to-l from-[#F37321] via-[#2B3D41] to-[#263235] text-sm font-medium px-4 sm:px-6 py-2.5  flex items-center justify-center gap-2 text-white hover:opacity-90 transition-opacity'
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

  const hasActiveFilters = () => {
    return (
      filters.collaborationType !== undefined ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.isNegotiable !== undefined ||
      filters.niche !== undefined ||
      (currentRole === 'brand' && filters.isBrand !== 'false' && filters.isBrand !== undefined) ||
      filters.status !== 'ongoing' ||
      filters.orderBy !== 'endDate' ||
      filters.orderDirection !== 'ASC'
    );
  };

  return (
    <div className={`flex flex-col lg:flex-row w-full ${showDetails ? 'gap-0 h-screen lg:max-h-screen' : 'gap-4 sm:gap-6 max-h-screen'} justify-start overflow-hidden bg-white`}>
      {/* Campaign List */}
      <div className={`flex flex-col no-scrollbar justify-start w-full lg:w-2/5 items-start gap-y-4 sm:gap-y-5 px-3 sm:px-5 pt-4 sm:pt-6 h-[calc(100vh-5rem)] ${showDetails ? 'hidden lg:flex' : 'flex'}`}
        style={{ minHeight: 0 }}
      >
        <h1 className='uppercase text-2xl sm:text-4xl lg:text-5xl font-bold font-big-shoulder tracking-wide text-gray-600'>New Campaigns</h1>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search campaigns..."
                value={filters.search || ''}
                onChange={handleSearch}
                className="w-full px-4 py-2 border border-[#F0F0F5] rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent pl-10"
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
            className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-gray-700 bg-white border ${hasActiveFilters() ? 'border-orange-500 text-orange-500' : 'border-[#F0F0F5]'} rounded-lg hover:bg-gray-50 relative`}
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
            {hasActiveFilters() && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full"></span>
            )}
          </button>
        </div>

        {/* Infinite Scroll Container */}
        <div id="campaign-list" className='w-full flex-1 overflow-y-auto hide-scrollbar'>
          {/* Loading state for campaigns (initial, search, or filter) */}
          {(campaignsLoading && !campaigns.length) || isSearchFilterLoading ? (
            <div className="flex flex-col gap-4 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-row justify-between gap-x-3 items-start py-3 w-full border-b border-[#F0F0F5] px-2 sm:px-5">
                  <div className='flex justify-start items-center gap-x-2 sm:gap-x-3'>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200" />
                    <div className='flex flex-col justify-start gap-2'>
                      <div className="h-4 bg-gray-200 rounded w-32" />
                      <div className="h-3 bg-gray-200 rounded w-24" />
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded w-16" />
                </div>
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <p className="text-lg font-medium">No campaigns found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <InfiniteScroll
              dataLength={campaigns.length + apiFetchedCampaigns.length}
              next={handleLoadMore}
              hasMore={!isSearchFilterLoading && (meta?.hasNextPage || false)}
              loader={
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                  <span className="ml-2 text-[#515162] text-sm">Loading more...</span>
                </div>
              }
              endMessage={
                <div className="text-center py-4 text-[#515162] text-sm">
                  No more campaigns to load.
                </div>
              }
              scrollableTarget="campaign-list"
            >
              {/* API Fetched Campaigns - campaigns fetched directly from API when not found in store */}
              {apiFetchedCampaigns.map((campaign, index) => {
                // Skip if this campaign is already in the main campaigns list
                const existsInMainList = campaigns.some(c => c.id === campaign.id);
                if (existsInMainList) return null;

                return (
                  <div
                    key={`api-${campaign.id}`}
                    className={selectedCampaign?.id === campaign.id ? 'bg-[#F0F0F5]' : ''}
                    onClick={() => handleCampaignClick(campaign)}
                  >
                    {renderCampaignCard(campaign, -index - 1)}
                  </div>
                );
              })}

              {/* Selected Campaign Card - campaigns from sessionStorage (currently disabled) */}
              {selectedCampaign && isStatePassedCampaign && !isApiFetchedCampaign && !apiFetchedCampaigns.some(c => c.id === selectedCampaign.id) && (
                <div className="border-b border-[#F0F0F5] bg-[#F0F0F5]">
                  {renderCampaignCard(selectedCampaign, -1)}
                </div>
              )}

              {/* Main Campaign List - campaigns from store with highlighting for selected campaign */}
              {campaigns.map((campaign, index) => {
                // All campaigns from store are shown, selected campaign gets highlighted
                return (
                  <div
                    key={campaign.id}
                    className={selectedCampaign?.id === campaign.id ? 'bg-[#F0F0F5]' : ''}
                    onClick={() => handleCampaignClick(campaign)}
                  >
                    {renderCampaignCard(campaign, index)}
                  </div>
                );
              })}
            </InfiniteScroll>
          )}
        </div>
      </div>

      {/* Campaign Details - Always shown on large screens, full screen on mobile when selected */}
      <div
        className={`flex flex-col gap-4 ${showDetails ? 'w-full h-screen lg:h-[calc(100vh-5rem)]' : 'w-full lg:w-3/5 h-[calc(100vh-5rem)]'} p-3 min-h-0 lg:border-l border-[#000] ${showDetails ? 'flex' : 'hidden lg:flex'}`}
        style={{ minHeight: 0 }}
      >
        {/* Back Button - Only visible on mobile */}
        {showDetails && (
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
        )}

        {/* Details Content */}
        {selectedCampaign ? (
          <div className='flex-1 min-h-0 overflow-y-auto hide-scrollbar space-y-4'>
            {/* Campaign Header */}
            <div className='w-full bg-[#FFF7EA] p-3 sm:p-5 border-l-2 border-b-2 border border-[#2C3E42]'>
              {/* Loading state for campaign details */}
              {/* {campaignsLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gray-200"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-20 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              ) : ( */}
              <>
                <div className='flex flex-col sm:flex-row justify-between gap-4 items-start w-full'>
                  {/* <div className='flex items-center gap-3 w-full sm:w-auto'>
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
                      <h2 className=' font-bold uppercase text-base sm:text-2xl line-clamp-1 text-gray-600'>{selectedCampaign?.name || 'Campaign Name'}</h2>
                      <p className='text-gray-600 text-sm sm:text-lg line-clamp-1'>@{selectedCampaign?.user?.username || 'Brand'}</p>
                      <p className='text-[#279C9C] text-sm'>98% Match For Your Profile</p>
                    </div>
                  </div> */}


                  <div className='flex flex-col justify-start items-start gap-y-2.5'>
                    <div className='flex flex-row justify-start items-center gap-x-2 sm:gap-x-3'>
                      <Image
                        src={getValidImageUrl(selectedCampaign?.banner)}
                        alt={selectedCampaign?.name || 'Campaign'}
                        width={48}
                        height={48}
                        className="w-10 h-10 sm:w-16 sm:h-16 object-cover rounded-full"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/campaign.png';
                        }}
                      />
                      <div className='flex flex-col justify-start'>
                        <div className='flex items-center'>
                          <p className=' font-bold uppercase text-base sm:text-2xl line-clamp-1 text-[#3A3A47]'>{selectedCampaign?.name || 'Unnamed Campaign'}</p>
                        </div>
                        <p className='text-gray-600 text-sm sm:text-lg line-clamp-1'>@{selectedCampaign?.user?.username || 'Brand'}</p>
                      </div>
                    </div>
                    <div className='text-[#279C9C] font-bold ml-12 sm:ml-15 text-xs sm:text-sm'>{calculateProfileMatch(selectedCampaign?.niche || [])}% Match For Your Profile</div>
                  </div>
                  {renderApplicationButton()}
                </div>

                {/* Description*/}
                <div className='mt-6 space-y-2 w-full'>
                  <p className='text-sm  text-[#6B6B6B]'>Description</p>
                  <p className=' text-sm sm:text-lg text-gray-700 leading-relaxed max-w-full break-words'>{selectedCampaign?.description || 'No description available'}</p>
                </div>

                <hr className='my-6 border-[#D3D4DD]' />

                {/* Campaign Details */}
                <div className='grid sm:grid-cols-2 gap-4 sm:gap-6'>

                  <div>
                    <p className=' font-medium text-sm text-[#6B6B6B]'>Influencer Category</p>
                    <div className='flex flex-wrap gap-2'>
                      {selectedCampaign?.influencerCategories?.length > 0 ? (
                        selectedCampaign?.influencerCategories?.map((category, index) => (
                          <p key={index} className='text-base sm:text-lg text-[#000] capitalize text-gray-600 mt-1'>{category.type}</p>
                        ))
                      ) : (
                        <p className='text-base sm:text-lg text-[#000] capitalize text-gray-700 mt-1'>All</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className=' text-sm text-[#6B6B6B] font-medium'>Campaign Duration</p>
                    <p className='text-base sm:text-lg text-[#000] text-gray-700 mt-1'>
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
                        <span className='px-3 py-1 border border-black text-sm text-gray-700'>
                          Any
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
              {/* )} */}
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
        ) : isSearchFilterLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-pulse space-y-4 w-full">
              <div className="bg-[#FFF7EA] p-3 sm:p-5 border-l-2 border-b-2 border border-[#2C3E42]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gray-200"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
                <div className="space-y-2 mt-6">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-20 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-gray-100 p-4 sm:p-5">
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="bg-gray-100 p-4 sm:p-5">
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a campaign to view details
          </div>
        )}
      </div>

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