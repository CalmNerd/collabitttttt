"use client";
import React, { useState, useEffect } from "react";
import Cards, { CardSkeleton } from "./Cards";
import { motion } from "framer-motion";
import Pagination from "./Pagination";
import AdvancedFiltersPopup from './AdvancedFiltersPopup';
import { useMarketplace } from "@/hooks/useMarketplace";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useUser } from "@/hooks/useUser";
import { useInfluencerMatcher } from "@/hooks/useInfluencerMatcher";
import Link from "next/link";
import { Search } from "lucide-react";

const MarketPlace = () => {
  const {
    searchQuery,
    setSearchQuery,
    showSuccessModal,
    setShowSuccessModal,
    lastAddedName,
    influencers,
    totalPages,
    currentPage,
    loading,
    error,
    filters,
    handleSearch,
    handleFilterChange,
    handleClearFilters,
  } = useMarketplace();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Auth and User store
  const { user: authUser } = useAuthStore();
  const { userData } = useUserStore();
  const { fetchUserData } = useUser();
  const { calculateProfileMatch } = useInfluencerMatcher();

  // Load initial data and user info
  useEffect(() => {
    if (!authUser && !userData) {
      fetchUserData();
    }
  }, [authUser, userData, fetchUserData]);

  // Handle search input change
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Add match scores to influencers
  const influencersWithMatch = influencers.map((influencer) => ({
    ...influencer,
    matchScore: calculateProfileMatch(influencer.niche)
  }));

  return (
    <div className="w-full relative mx-auto px-3 lg:px-0 pb-10">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 bg-opacity-50">
          <div className="bg-white p-6 rounded-none border-2 border-black max-w-md w-full mx-4 sm:mx-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold ">Added to Cart</h3>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18" stroke="#506569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M6 6L18 18" stroke="#506569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-gray-700">
                <span className="font-semibold ">{lastAddedName}</span> has been added to your cart.
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 px-4 py-2 text-white bg-[#F37321]"
              >
                Continue Shopping
              </button>
              <Link href="/brand/cart" className="flex-1 cursor-pointer">
                <button className="w-full px-4 py-2  text-[#F37321] border border-[#F37321]">
                  View Cart
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search Form */}
      <div className="max-w-2xl mx-auto z-40 mt-5 sm:mt-10 w-full px-4 sm:px-0">
        <form onSubmit={handleSearch} className="bg-gradient-to-r">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search influencers..."
              value={searchQuery}
              onChange={handleSearchInputChange}
              className="w-full px-4 py-2 pr-24 border border-[#2B3D41] focus:outline-none focus:ring-1 focus:ring-[#2B3D41] focus:border-transparent"
            />
            <button
              type="button"
              onClick={handleSearch}
              className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-white bg-[#2B3D41] px-2 h-8 min-w-max cursor-pointer"
              tabIndex={0}
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
              <span className="ml-1 text-xs sm:text-sm font-medium">Search</span>
            </button>
          </div>
        </form>
      </div>

      {/* Filter Section */}
      <div className="mt-6 pb-6 sm:px-20 px-4 max-w-7xl w-full mx-auto">
        <div className="flex justify-between items-center">
          <h3 className="text-lg uppercase font-medium ">
            Showing {influencers.length} Influencers
          </h3>
          <button
            onClick={() => setShowAdvancedFilters(true)}
            className="bg-[#F37321] hover:bg-[#e5651c]  text-white px-6 py-3 font-medium transition-colors flex items-center gap-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <motion.div
        className="h-full grid gap-10 lg:gap-x-8 py-4 lg:gap-y-8 px-4 lg:px-20 w-full mx-auto sm:grid-cols-2 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-4 place-content-center pb-20 max-h-full overflow-y-auto hide-scrollbar"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1
            }
          }
        }}
      >
        {loading ? (
          // Show skeleton cards while loading
          Array.from({ length: 8 }).map((_, index) => (
            <motion.div
              key={`skeleton-${index}`}
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    delay: index * 0.1,
                    duration: 0.3
                  }
                }
              }}
              className="h-full"
            >
              <CardSkeleton />
            </motion.div>
          ))
        ) : error ? (
          <div className="col-span-full text-center py-10 text-red-500">{error}</div>
        ) : influencersWithMatch.length > 0 ? (
          influencersWithMatch.map((influencer) => (
            <motion.div
              key={influencer.influencerId}
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0 }
              }}
              className="h-full"
            >
              <Cards influencer={influencer} />
            </motion.div>
          ))
        ) : (
          <motion.div
            className="col-span-full text-center py-5 sm:py-10 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex flex-col items-center gap-4">
              <svg
                className="w-24 sm:w-32 h-24 sm:h-32 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-lg sm:text-xl text-gray-500">
                No influencers found matching your search
              </p>
              <button
                onClick={handleClearFilters}
                className="text-[#F37321] hover:underline text-sm sm:text-base"
              >
                Clear search
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Pagination */}
      {influencers.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => handleFilterChange({ ...filters, page })}
          onPreviousPage={() => handleFilterChange({ ...filters, page: currentPage - 1 })}
          onNextPage={() => handleFilterChange({ ...filters, page: currentPage + 1 })}
        />
      )}

      {/* Advanced Filters Popup */}
      <AdvancedFiltersPopup
        isOpen={showAdvancedFilters}
        onClose={() => setShowAdvancedFilters(false)}
        onApplyFilters={handleFilterChange}
        currentFilters={filters}
      />
    </div>
  );
};

export default MarketPlace;