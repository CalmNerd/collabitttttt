"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Cards from "../Marketplace/Cards";
import { useWishlist } from "@/hooks/useWishlist";
import { Influencer } from "@/types/influencer";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";

const WishList = () => {
    const cardsPerPage = 8;
    const [currentPage, setCurrentPage] = useState(1);
    const [displayedInfluencers, setDisplayedInfluencers] = useState<Influencer[]>([]);
    const currentRole = usePathname().split('/')[1];

    const {
        wishlist,
        loading: wishlistLoading,
        error: wishlistError,
        fetchWishlist
    } = useWishlist();

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

    useEffect(() => {
        if (wishlist) {
            const allInfluencers = wishlist.flatMap(w => w.influencers);
            setDisplayedInfluencers(allInfluencers);
        }
    }, [wishlist]);

    // Pagination calculations
    const indexOfLastCard = currentPage * cardsPerPage;
    const indexOfFirstCard = indexOfLastCard - cardsPerPage;
    const currentCards = displayedInfluencers.slice(indexOfFirstCard, indexOfLastCard);
    const totalPages = Math.ceil(displayedInfluencers.length / cardsPerPage);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handleRemoveFromList = (influencerId: number) => {
        setDisplayedInfluencers(prev => prev.filter(inf => inf.influencerId !== influencerId));
        // Adjust current page if necessary
        const newTotalPages = Math.ceil((displayedInfluencers.length - 1) / cardsPerPage);
        if (currentPage > newTotalPages) {
            setCurrentPage(Math.max(1, newTotalPages));
        }
    };

    if (wishlistLoading) {
        return (
            <div className="w-full h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#F37321]"></div>
            </div>
        );
    }

    if (wishlistError) {
        return (
            <div className="w-full h-screen flex items-center justify-center text-red-500">
                {wishlistError}
            </div>
        );
    }

    return (
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8 sm:py-12 w-full">
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
                    <a href={`/${currentRole}/marketplace`} className="flex items-center hover:opacity-80 transition-opacity">
                        <button className="border items-center border-[#2C3E42] px-4 py-2 hover:scale-105 transition-all duration-100 delay-100 ease-linear flex gap-2 cursor-pointer">
                            <ChevronLeft className="w-5 h-5" />
                            <span className="text-gray-800 font-medium">Back</span>
                        </button>
                    </a>
                    <h1 className="text-2xl sm:text-3xl font-semibold font-big-shoulder text-gray-900 underline decoration-2 w-full text-center">Wishlist</h1>
                </div>
            </div>
            {displayedInfluencers.length > 0 && (
                <div className="w-full mb-3">
                    <span className="px-3 py-1 border border-orange-400 text-orange-600 text-base font-semibold">
                        Total: {displayedInfluencers.length} item{displayedInfluencers.length !== 1 ? 's' : ''}
                    </span>
                </div>
            )}

            {displayedInfluencers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-8">
                    <svg
                        className="w-20 h-20 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                    </svg>
                    <p className="text-xl text-gray-600">Your wishlist is empty</p>
                    <a
                        href={`/${currentRole}/marketplace`}
                        className="px-6 py-3 bg-[#F37321] text-white rounded-none font-medium hover:bg-[#d65d0d] transition-all shadow-sm hover:shadow-md"
                    >
                        Discover Influencers
                    </a>
                </div>
            ) : (
                <>
                    <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                        {currentCards.map((influencer) => (
                            <Cards
                                key={influencer.influencerId}
                                influencer={influencer}
                                onWishlistRemove={() => handleRemoveFromList(influencer.influencerId)}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center sm:justify-end items-center gap-4 py-8">
                            <button
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                            >
                                <Image
                                    src="/Cards/left.svg"
                                    alt="Previous"
                                    width={20}
                                    height={20}
                                    className={`w-5 h-5 ${currentPage === 1 ? "opacity-50" : ""}`}
                                />
                            </button>

                            <div className="flex gap-2">
                                {Array.from({ length: totalPages }).map((_, index) => (
                                    <button
                                        key={index}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all ${currentPage === index + 1
                                            ? "bg-[#3A3A47] text-white shadow-sm"
                                            : "text-gray-700 hover:bg-gray-100"
                                            }`}
                                        onClick={() => handlePageChange(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                            >
                                <Image
                                    src="/Cards/left.svg"
                                    alt="Next"
                                    width={20}
                                    height={20}
                                    className={`w-5 h-5 rotate-180 ${currentPage === totalPages ? "opacity-50" : ""}`}
                                />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default WishList;