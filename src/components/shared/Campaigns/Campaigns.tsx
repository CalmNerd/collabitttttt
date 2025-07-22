"use client";
import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { useCampaigns } from "@/hooks/useCampaigns";
import { useAppliedCampaigns } from "@/hooks/useAppliedCampaigns";
import { Campaign, CampaignFilters } from "@/lib/types/campaign";
import MessagesDropdown from "../MessagesDropdown";
import Link from "next/link";
import MultipleSelector, { Option } from "@/components/ui/multiselect";
import { useUser } from "@/hooks/useUser";
import Pagination from "../Marketplace/Pagination";
import { useCampaignStore } from "@/stores/campaignStore";

// Format date function
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Define an SVG data URI for the default campaign image
const DEFAULT_CAMPAIGN_IMAGE = '/campaign.png';

// Define an SVG data URI for the no campaigns image
// const NO_CAMPAIGNS_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 24 24' fill='none' stroke='%23666666' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z'%3E%3C/path%3E%3Cpath d='M13 2v7h7'%3E%3C/path%3E%3Ccircle cx='12' cy='13' r='4'%3E%3C/circle%3E%3Cline x1='12' y1='9' x2='12' y2='17'%3E%3C/line%3E%3Cline x1='8' y1='13' x2='16' y2='13'%3E%3C/line%3E%3C/svg%3E";

const FilterModal = ({
  isOpen,
  onClose,
  onApply,
  currentFilters
}: {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: CampaignFilters) => void;
  currentFilters: CampaignFilters;
}) => {
  const isBrand = usePathname().startsWith('/brand');

  const [filters, setFilters] = useState<CampaignFilters>({
    niche: currentFilters.niche || '',
    isBrand: currentFilters.isBrand
  });

  const nicheOptions: Option[] = [
    { value: 'fashion', label: 'Fashion' },
    { value: 'beauty', label: 'Beauty' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'tech', label: 'Technology' },
    { value: 'food', label: 'Food' },
    { value: 'travel', label: 'Travel' },
    { value: 'health', label: 'Health' },
    { value: 'sports', label: 'Sports' },
    { value: 'music', label: 'Music' },
    { value: 'art', label: 'Art' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    if (isOpen) {
      setFilters({
        niche: currentFilters.niche || '',
        isBrand: currentFilters.isBrand
      });
    }
  }, [isOpen, currentFilters]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-[500px] max-h-[90vh]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-[#2C3E42]">Advanced Filters</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {isBrand && (
            <div className="flex items-center justify-between py-2 border-b">
              <label className="text-sm font-medium text-gray-700">Show Only My Campaigns</label>
              <button
                onClick={() => setFilters(prev => ({ ...prev, isBrand: prev.isBrand === 'true' ? undefined : 'true' }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${filters.isBrand === 'true' ? 'bg-[#F37321]' : 'bg-gray-200'
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${filters.isBrand === 'true' ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Niche</label>
            <MultipleSelector
              value={filters.niche ? filters.niche.toString().split(',').map(n => ({ value: n, label: n.charAt(0).toUpperCase() + n.slice(1) })) : []}
              onChange={(selected: Option[]) => setFilters({ ...filters, niche: selected.map(s => s.value).join(',') })}
              options={nicheOptions}
              placeholder="Select niches..."
              className="w-full"
            />
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={() => {
              const resetFilters = { niche: '', isBrand: isBrand ? undefined : filters.isBrand };
              setFilters(resetFilters);
              onApply(resetFilters);
              onClose();
            }}
            className="px-4 py-2 text-red-600 border border-red-300 rounded-md hover:bg-red-50"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onApply(filters);
              onClose();
            }}
            className="px-4 py-2 bg-[#F37321] text-white rounded-md hover:bg-[#e0661a]"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

const Campaigns = () => {
  const router = useRouter();
  const pathname = usePathname();
  const isInfluencer = pathname.startsWith('/influencer');
  const isBrand = pathname.startsWith('/brand');
  const isUser = pathname.startsWith('/user');
  const { userData } = useUser();
  const { reset } = useCampaignStore();
  // Compute initial filters before calling the hook
  const initialTab = isInfluencer ? "applied" : isBrand ? "all" : "all";
  const getBaseFilters = (tabId: string, filters?: CampaignFilters) => {
    const baseFilters: CampaignFilters = {
      orderBy: 'endDate',
      orderDirection: 'DESC',
      limit: 12,
      page: 1
    };

    if (isBrand && filters?.isBrand === 'true') {
      baseFilters.isBrand = 'true';
    }

    if (isBrand) {
      switch (tabId) {
        case 'ongoing':
          baseFilters.status = 'ongoing';
          break;
        case 'closed':
          baseFilters.status = 'past';
          break;
        // 'all' case - no status filter
      }
    } else if (isInfluencer) {
      switch (tabId) {
        case 'new':
          // baseFilters.status = 'upcoming';
          break;
        case 'your':
          baseFilters.isEligible = true;
          break;
        // 'applied' case - handled by applied campaigns hook
      }
    } else if (isUser) {
      // For users, just show all campaigns with basic sorting
    }

    return baseFilters;
  };
  const initialFilters = getBaseFilters(initialTab);

  // State management
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<CampaignFilters>({});

  // Dynamic tab state based on user role
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  // Hook calls - always call hooks at the top level
  const {
    campaigns: newCampaigns,
    meta: newCampaignsMeta,
    isLoading: isNewCampaignsLoading,
    handlePageChange: handleNewCampaignsPageChange,
    handleFilterChange: handleNewCampaignsFilterChange
  } = useCampaigns(initialFilters);

  const yourCampaignsFilters = getBaseFilters('your');
  
  const {
    campaigns: influencerCampaigns,
    meta: influencerCampaignsMeta,
    isLoading: isInfluencerCampaignsLoading,
    handlePageChange: handleInfluencerCampaignsPageChange,
    handleFilterChange: handleInfluencerCampaignsFilterChange
  } = useCampaigns(yourCampaignsFilters);

  const {
    appliedCampaigns,
    meta: appliedCampaignsMeta,
    isLoading: isAppliedCampaignsLoading,
    handlePageChange: handleAppliedCampaignsPageChange,
    handleFilterChange: handleAppliedCampaignsFilterChange
  } = useAppliedCampaigns();

  // Dynamic tab configuration
  const getTabConfig = () => {
    if (isInfluencer) {
      return [
        { id: "applied", label: "Applied Campaigns" },
        { id: "your", label: "Your Campaigns" },
        { id: "new", label: "New Campaigns" }
      ];
    } else if (isBrand) {
      return [
        { id: "all", label: "All Campaigns" },
        { id: "ongoing", label: "Ongoing Campaigns" },
        { id: "closed", label: "Closed Campaigns" }
      ];
    } else if (isUser) {
      return [
        { id: "all", label: "All Campaigns" }
      ];
    }
    return [];
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);

    // Reset search and get base filters for this tab
    setSearchQuery("");
    const baseFilters = getBaseFilters(tabId, currentFilters);

    // Preserve modal filters (like niche) but reset tab-specific filters
    const newFilters = {
      ...baseFilters,
      niche: currentFilters.niche || undefined,
      search: undefined
    };

    setCurrentFilters(newFilters);

    // Apply filters to appropriate hook
    if (isInfluencer && tabId === "your") {
      handleInfluencerCampaignsFilterChange(newFilters);
    } else if (isInfluencer && tabId === "applied") {
      handleAppliedCampaignsFilterChange(newFilters);
    } else {
      handleNewCampaignsFilterChange(newFilters);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchValue = e.target.value;
    setSearchQuery(searchValue);

    // Apply search with current filters
    const newFilters = {
      ...currentFilters,
      search: searchValue || undefined,
      page: 1 // Reset to first page when searching
    };

    setCurrentFilters(newFilters);

    // Apply to appropriate hook based on active tab
    if (isInfluencer && activeTab === "your") {
      handleInfluencerCampaignsFilterChange(newFilters);
    } else if (isInfluencer && activeTab === "applied") {
      handleAppliedCampaignsFilterChange(newFilters);
    } else {
      handleNewCampaignsFilterChange(newFilters);
    }
  };

  const handleModalFilterApply = (modalFilters: CampaignFilters) => {
    // Combine modal filters with current tab filters
    const newFilters = {
      ...currentFilters,
      ...modalFilters,
      page: 1 // Reset to first page when applying filters
    };

    setCurrentFilters(newFilters);

    // Apply to appropriate hook based on active tab
    if (isInfluencer && activeTab === "your") {
      handleInfluencerCampaignsFilterChange(newFilters);
    } else if (isInfluencer && activeTab === "applied") {
      handleAppliedCampaignsFilterChange(newFilters);
    } else {
      handleNewCampaignsFilterChange(newFilters);
    }
  };

  // Initialize filters when component mounts or role changes
  useEffect(() => {
    const initialFilters = getBaseFilters(activeTab, currentFilters);
    setCurrentFilters(initialFilters);

    // Apply initial filters to appropriate hook
    if (isInfluencer && activeTab === "your") {
      handleInfluencerCampaignsFilterChange(initialFilters);
    } else if (isInfluencer && activeTab === "applied") {
      handleAppliedCampaignsFilterChange(initialFilters);
    } else {
      handleNewCampaignsFilterChange(initialFilters);
    }
  }, []);

  // Determine campaign status based on dates
  const getCampaignStatus = (startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return 'Upcoming';
    if (now > end) return 'Past';
    return 'Ongoing';
  };

  const handleCampaignClick = (campaign: Campaign) => {
    const baseUrl = isInfluencer ? '/influencer/campaigns' :
      isBrand ? '/brand/campaigns' :
        '/user/campaigns';
    // Store campaign data in sessionStorage and pass ID in query
    // sessionStorage.setItem('selectedCampaign', JSON.stringify(campaign));
    reset();
    router.push(`${baseUrl}?selected=${campaign.id}`);
  };

  const renderCampaignCard = (campaign: Campaign) => {
    // console.log("campaign data", new Date(campaign.startDate), new Date(campaign.endDate));
    const status = getCampaignStatus(campaign.startDate, campaign.endDate);
    // console.log("status", status);

    const cardContent = (
      <div
        className="bg-white rounded-lg flex box-shadow border border-black flex-col w-full max-h-[191px] min-h-[191px] h-auto aspect-[224/107] justify-between cursor-pointer hover:shadow-lg transition-shadow"
        key={campaign.id}
        onClick={() => handleCampaignClick(campaign)}
      >
        <div className="bg-[#2C3E42] rounded-t-lg text-white font-medium text-2xl">
          <div className="relative py-0 px-7 gap-5 flex justify-start items-center">
            <Image
              src={typeof campaign.banner === 'string' && campaign.banner.startsWith('http') ? campaign.banner : DEFAULT_CAMPAIGN_IMAGE}
              className="rounded-full border-2 border-white translate-y-5 size-20 object-cover"
              alt={campaign.name}
              width={80}
              height={80}
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_CAMPAIGN_IMAGE;
                (e.target as HTMLImageElement).onerror = null;
              }}
            />

            <Image
              src={
                userData?.influencer?.profilePicture
                  ? userData.influencer.profilePicture
                  : (userData?.brand?.status === "approved" && userData?.brand?.brandLogo)
                    ? userData.brand.brandLogo
                    : "/Profile/Profileshow.png"
              }
              className="absolute rounded-full border translate-y-10 translate-x-12 size-10 object-cover"
              alt={campaign.name}
              width={40}
              height={40}
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_CAMPAIGN_IMAGE;
                (e.target as HTMLImageElement).onerror = null;
              }}
            />
            <p className="mb-3 text-xl font-normal tracking-wide capitalize translate-y-6 line-clamp-1">
              {campaign.name}
            </p>
            <p className="absolute translate-y-[60px] translate-x-[100px] text-gray-500 text-sm sm:text-lg capitalize translate-y-8 max-w-[130px] truncate">
              @{campaign?.user?.username || 'Brand'}
            </p>
          </div>
        </div>

        <div className="">
          {/* <div className="flex justify-center font-medium text-[#2C3E42] max-w-sm py-2 w-full">
          </div> */}

          {/* <div className="flex flex-wrap gap-2 px-8 py-2">
            {campaign.niche && (
              <>
                {campaign.niche.slice(0, 2).map((tag: string, index: number) => (
                  <span key={index} className="bg-gray-100 px-2 py-1 rounded text-sm">
                    {tag}
                  </span>
                ))}
                {campaign.niche.length > 2 && (
                  <div className="relative group">
                    <span className="bg-gray-100 px-2 py-1 rounded text-sm cursor-pointer">
                      +{campaign.niche.length - 2} more
                    </span>
                    <div className="absolute z-10 invisible group-hover:visible bg-white shadow-lg rounded-md p-2 mt-1">
                      {campaign.niche.slice(2).map((tag: string, index: number) => (
                        <div key={index} className="px-2 py-1 text-sm whitespace-nowrap">
                          {tag}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div> */}

          <div className="flex mx-auto justify-between w-full items-center px-8 border-t border-[#F0F0F5] gap-1 py-4">
            <div className="flex justify-start items-start flex-1 min-w-0 gap-2">
              {/* <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-600 flex-shrink-0"
              >
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg> */}

              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 2V6" stroke="#3A3A47" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16 2V6" stroke="#3A3A47" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M21 17V6C21 5.46957 20.7893 4.96086 20.4142 4.58579C20.0391 4.21071 19.5304 4 19 4H5C4.46957 4 3.96086 4.21071 3.58579 4.58579C3.21071 4.96086 3 5.46957 3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H16L21 17Z" stroke="#3A3A47" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 10H21" stroke="#3A3A47" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 22V18C15 17.4696 15.2107 16.9609 15.5858 16.5858C15.9609 16.2107 16.4696 16 17 16H21" stroke="#3A3A47" strokeLinecap="round" strokeLinejoin="round" />
              </svg>



              <p className="text-[#2C3E42] text-base whitespace-nowrap overflow-hidden text-ellipsis min-w-0">
                {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
              </p>
            </div>

            <div>
              <button
                className={`text-white px-4 py-1 ${status === "Ongoing" ? 'bg-[#279C9C]' :
                  status === "Upcoming" ? 'bg-[#AC71F0]' :
                    'bg-[#BF4D18]'
                  }`}
              >
                {status === "Ongoing" ? "Ongoing" : status === "Upcoming" ? "Upcoming" : "Closed"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );

    return cardContent;
  };

  // Get current campaigns and loading state based on active tab and user role
  const getCurrentCampaignsData = () => {
    if (isInfluencer && activeTab === "your") {
      return {
        campaigns: influencerCampaigns,
        meta: influencerCampaignsMeta,
        isLoading: isInfluencerCampaignsLoading,
        handlePageChange: handleInfluencerCampaignsPageChange,
        emptyMessage: "No joined campaigns"
      };
    } else if (isInfluencer && activeTab === "applied") {
      return {
        campaigns: appliedCampaigns ? appliedCampaigns.map(app => app.campaign) : [],
        meta: appliedCampaignsMeta,
        isLoading: isAppliedCampaignsLoading,
        handlePageChange: handleAppliedCampaignsPageChange,
        emptyMessage: "No applied campaigns"
      };
    } else {
      return {
        campaigns: newCampaigns || [],
        meta: newCampaignsMeta,
        isLoading: isNewCampaignsLoading,
        handlePageChange: handleNewCampaignsPageChange,
        emptyMessage: isInfluencer ? "There are no new campaigns available at the moment." :
          isBrand ? "Try adjusting your filters or search criteria" :
            "No campaigns found"
      };
    }
  };

  const { campaigns, meta, isLoading, emptyMessage } = getCurrentCampaignsData();
  const tabConfig = getTabConfig();

  // Mobile tab selector component
  const MobileTabSelector = () => {
    if (isUser) return null; // Users only have one tab, no need for selector

    return (
      <div className="sm:hidden mb-4">
        <select
          value={activeTab}
          onChange={(e) => handleTabClick(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
        >
          {tabConfig.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label}
            </option>
          ))}
        </select>
      </div>
    );
  };

  const handleEmptyCampaigns = () => {
    if (isBrand) {
      router.push("/brand/launch-campaign");
    } else if (isInfluencer) {
      router.push("/influencer/campaigns");
    } else {
      router.push("/user/");
    }
  };

  return (
    <div className="w-full max-w-[90rem] mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:gap-6">
        <div>
          {/* Header */}
          <div className="flex flex-col md:flex-row sm:justify-between justify-start gap-4 sm:gap-6 items-center mb-4 sm:mb-6">
            <div className="w-full flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full flex flex-col gap-2">
                <h1 className="text-3xl sm:text-4xl font-bold font-big-shoulder text-[#2C3E42]">Campaigns</h1>
              </div>
            </div>

            {isBrand && <Link href="/brand/applicants" className="bg-[#2C3E42] text-white px-8 py-3 rounded-md">Applicants</Link>}

            {!isUser && <MessagesDropdown />}
          </div>

          {/* Mobile Tab Selector */}
          <MobileTabSelector />

          {/* Search and Filter */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Desktop tabs */}
            <div className="w-full hidden sm:block">
              <nav className="-mb-px flex gap-4 sm:gap-6">
                {tabConfig.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`py-3 cursor-pointer sm:py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === tab.id
                      ? "border-[#F37321] text-[#F37321]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex w-full flex-row justify-between md:justify-end gap-4 sm:gap-6 items-center">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search campaigns..."
                    value={searchQuery}
                    onChange={handleSearch}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321] pl-10 text-sm sm:text-base"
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
                className={`flex cursor-pointer items-center gap-2 px-3 sm:px-4 py-2 text-sm sm:text-base ${currentFilters.niche || currentFilters.isBrand === 'true' ? 'text-[#F37321] border-[#F37321]' : 'text-gray-700 border-gray-300'
                  } bg-white border rounded-lg hover:bg-gray-50 relative`}
              >
                {(currentFilters.niche || currentFilters.isBrand === 'true') && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#F37321] rounded-full"></span>
                )}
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
          </div>
        </div>

        {/* Campaign Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {isLoading ? (
            <>
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg flex box-shadow border flex-col w-full max-h-[191px] min-h-[191px] h-auto aspect-[224/107] justify-between">
                  <div className="relative bg-gray-200 animate-pulse rounded-t-lg h-16">
                    <div className="absolute -bottom-8 left-7">
                      <div className="rounded-full border-2 border-white bg-gray-200 animate-pulse size-16"></div>
                    </div>
                    <div className="absolute rounded-full border translate-y-16 translate-x-16 size-9">
                      <div className="rounded-full border-2 border-white bg-gray-200 animate-pulse size-9"></div>
                    </div>
                  </div>
                  <div className="mt-16">
                    {/* <div className="flex justify-center font-medium max-w-sm py-2 w-full">
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2"></div>
                    </div> */}
                    {/* <div className="flex flex-wrap gap-2 px-8 py-2">
                      {[1, 2].map((tag) => (
                        <div key={tag} className="h-6 bg-gray-200 animate-pulse rounded w-20"></div>
                      ))}
                    </div> */}
                    <div className="flex mx-auto justify-between w-full items-center px-8 border-t border-[#F0F0F5] gap-3 py-4">
                      <div className="flex justify-start items-start w-full gap-2">
                        <div className="h-5 bg-gray-200 animate-pulse rounded w-32"></div>
                      </div>
                      <div>
                        <div className="h-8 bg-gray-200 animate-pulse rounded w-24"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : campaigns && campaigns.length > 0 ? (
            campaigns.map((campaign) => renderCampaignCard(campaign))
          ) : (
            <div className="col-span-full flex justify-center items-center w-full bg-[#F0F0F5]">

              {/* show this only if no data, other wise show try adjusting filter data or search data */}
              <div className="col-span-full flex flex-col md:flex-row justify-center items-center text-center gap-8 p-8 w-fit mx-auto h-[552px] sm:p-24">
                <Image
                  src={"/NoCampaign.svg"}
                  alt="No campaigns"
                  className="mx-auto mb-4 w-fit h-full"
                  width={128}
                  height={128}
                />
                <div className="flex flex-col items-center md:items-start justify-center gap-7">
                  <h3 className="xl md:text-4xl font-medium text-gray-900 text-left uppercase text-gray-600">{emptyMessage}</h3>
                  {/* <p className="mt-2 text-sm text-gray-500">{emptyMessage}</p> */}

                  {isBrand && <button className="text-orange-500 cursor-pointer text-lg border border-orange-500 px-10 md:px-20 py-3 md:py-6" onClick={handleEmptyCampaigns}>
                    Launch Campaign
                  </button>}
                  {isInfluencer && <button className="text-orange-500 cursor-pointer text-lg border border-orange-500 px-10 md:px-20 py-3 md:py-6" onClick={handleEmptyCampaigns}>
                    Join Campaign
                  </button>}
                  {/* {isUser && <button className="text-orange-500 cursor-pointer text-lg border border-orange-500 px-10 md:px-20 py-3 md:py-6" onClick={handleEmptyCampaigns}>
                  Explore Campaigns
                </button>} */}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {campaigns && campaigns.length > 0 && meta && (
          <div className="py-2">
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={(page: number) => {
                const newFilters = { ...currentFilters, page };
                setCurrentFilters(newFilters);

                if (isInfluencer && activeTab === "your") {
                  handleInfluencerCampaignsPageChange(page);
                } else if (isInfluencer && activeTab === "applied") {
                  handleAppliedCampaignsPageChange(page);
                } else {
                  handleNewCampaignsPageChange(page);
                }
              }}
              onPreviousPage={() => {
                const newPage = meta.page - 1;
                const newFilters = { ...currentFilters, page: newPage };
                setCurrentFilters(newFilters);

                if (isInfluencer && activeTab === "your") {
                  handleInfluencerCampaignsPageChange(newPage);
                } else if (isInfluencer && activeTab === "applied") {
                  handleAppliedCampaignsPageChange(newPage);
                } else {
                  handleNewCampaignsPageChange(newPage);
                }
              }}
              onNextPage={() => {
                const newPage = meta.page + 1;
                const newFilters = { ...currentFilters, page: newPage };
                setCurrentFilters(newFilters);

                if (isInfluencer && activeTab === "your") {
                  handleInfluencerCampaignsPageChange(newPage);
                } else if (isInfluencer && activeTab === "applied") {
                  handleAppliedCampaignsPageChange(newPage);
                } else {
                  handleNewCampaignsPageChange(newPage);
                }
              }}
            />
          </div>
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleModalFilterApply}
        currentFilters={currentFilters}
      />
    </div>
  );
};

export default Campaigns;