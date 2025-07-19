"use client";
import AnalyticsDashboard from "./AnalyticsDashboard";
import MetaAnalyticsDashboard from "./MetaAnalyticsDashboard";
import React, { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useSocial } from "@/hooks/useSocial";
import { BadgeCheck, Eye } from 'lucide-react';
import { User } from "@/lib/types/auth";
import { useMarketplace } from "@/hooks/useMarketplace";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/stores/authStore";
import { usePathname } from "next/navigation";
import { useViewInfluencer } from "@/hooks/useViewInfluencer";
import { Influencer } from "@/types/influencer";
import { formatNumber } from "@/lib/utils/validators";
import { YouTubeChannelResponse, UserMeResponse } from "@/lib/types/social";
import { YouTubeData, MetaData } from "@/lib/types/new-social";
import Carousel from "../business-matching-influencer/Carousel";
import { useInfluencerStore } from "@/stores/influencer";
import { EditProfileDialog } from "./EditProfileDialog";
import { useWishlist } from "@/hooks/useWishlist";
import { Heart } from "lucide-react";

interface ProfileViewProps {
    userData?: UserMeResponse['data'] | User | null;
    youtubeChannel?: YouTubeChannelResponse['data'] | null;
    isInfluencerView?: boolean;
    influencerId?: number;
}

interface ProfileHeaderProps {
    coverImage?: string | null;
    isInfluencerView?: boolean;
    isPurchased?: boolean;
    isLoading?: boolean;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ coverImage, isInfluencerView, isPurchased, isLoading }) => {
    const [imageError, setImageError] = useState(false);

    // Loading skeleton
    if (isLoading) {
        return (
            <div className="absolute top-0 left-0 -z-10 h-48 sm:h-64 md:h-96 w-full bg-gray-300 animate-pulse">
            </div>
        );
    }

    // Determine what to show
    const shouldShowCoverImage = () => {
        if (!isInfluencerView) {
            // Own profile view - show cover image if available
            return !!coverImage && !imageError;
        } else {
            // Influencer view - show cover image only if purchased and available
            return isPurchased && !!coverImage && !imageError;
        }
    };

    const showCoverImage = shouldShowCoverImage();

    // Default gradient background
    const gradientBackground = "bg-gradient-to-l from-[#F37321] via-[#2B3D41] via-57% to-[#263235] to-80%";

    return (
        <div className={`absolute top-0 left-0 -z-10 h-48 sm:h-64 md:h-96 w-full ${!showCoverImage ? gradientBackground : ''}`}>
            {showCoverImage && (
                <Image
                    src={coverImage!}
                    alt="Cover Image"
                    fill
                    className="object-cover"
                    onError={() => {
                        console.log('Cover image failed to load:', coverImage);
                        setImageError(true);
                    }}
                    onLoad={() => {
                        console.log('Cover image loaded successfully:', coverImage);
                    }}
                />
            )}
        </div>
    );
};

interface ProfileCardProps {
    influencerData: Influencer | null;
    userData: UserMeResponse['data'] | User | null;
    youtubeConnected: boolean;
    metaConnected: boolean;
    bannerUrl: string | null;
    isLoading: boolean;
    isInfluencerView?: boolean;
    isPurchased?: boolean;
}

const ProfileCard: React.FC<ProfileCardProps> = ({
    influencerData,
    userData,
    youtubeConnected,
    metaConnected,
    bannerUrl,
    isLoading,
    isInfluencerView,
    isPurchased = true
}) => {
    const { addToCart } = useMarketplace();
    const [cartStatus, setCartStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'already_in_cart'>(() =>
        influencerData?.isAddedToCart ? 'already_in_cart' : 'idle'
    );
    const [errorMessage, setErrorMessage] = useState<string>('');
    const pathname = usePathname();
    const currentRole = pathname.split('/')[1];
    const isUser = currentRole === 'user';
    const { user } = useAuthStore();
    const { fetchInfluencerById } = useInfluencerStore();
    const { addToWishlist, removeFromWishlist, loadingStates } = useWishlist();
    const [isInWishlist, setIsInWishlist] = useState(influencerData?.isAddedToWishlist || false);

    useEffect(() => {
        if (influencerData?.isAddedToCart) {
            setCartStatus('already_in_cart');
        } else {
            setCartStatus('idle');
        }
    }, [influencerData?.isAddedToCart]);

    useEffect(() => {
        setIsInWishlist(influencerData?.isAddedToWishlist || false);
    }, [influencerData?.isAddedToWishlist]);

    if (!user?.role) {
        return null;
    }

    const handleAddToCart = async () => {
        if (!influencerData?.influencerId) return;

        try {
            setCartStatus('loading');
            await addToCart(influencerData.influencerId);
            setCartStatus('success');

            // Auto-update to already_in_cart after success
            setTimeout(() => {
                setCartStatus('already_in_cart');
            }, 2000);
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Failed to add to cart';

            if (errorMsg.toLowerCase().includes('already in cart')) {
                setCartStatus('already_in_cart');
            } else {
                setCartStatus('error');
                setErrorMessage(errorMsg);

                // Reset error state after 3 seconds
                setTimeout(() => {
                    setCartStatus('idle');
                    setErrorMessage('');
                }, 3000);
            }
        }
    };

    const handleProfileUpdate = async () => {
        if (influencerData?.influencerId) {
            await fetchInfluencerById(influencerData.influencerId);
        }
        window.location.reload();
    };

    const handleWishlistToggle = async () => {
        if (!influencerData) return;

        try {
            if (isInWishlist) {
                await removeFromWishlist(influencerData);
                setIsInWishlist(false);
            } else {
                await addToWishlist(influencerData);
                setIsInWishlist(true);
            }
        } catch (error) {
            // Error handling is already managed in the hook with toast notifications
            console.error('Wishlist operation failed:', error);
        }
    };

    const renderButtons = () => {
        // If current role is user, return null to disable buttons
        if (isUser) {
            return null;
        }

        const cvButton = (
            <button className="px-4 py-3 md:px-7 md:py-4 border-black w-full text-base md:text-xl text-white bg-gradient-to-br from-[#28363A] to-[#925931] border flex items-center justify-center gap-3">
                <Image src="/Hidden/CV.svg" className="w-4 h-4 md:w-6 md:h-6" alt="CV" width={24} height={24} />
                Influencer CV
            </button>
        );

        const chatButton = (
            <Link className="w-full z-10" href={`/${currentRole}/messages`}>
                <button className="px-4 py-3 md:px-7 md:py-4 text-base md:text-xl border-[#2C3E42] w-full text-[#2C3E42] border cursor-pointer">
                    Chat
                </button>
            </Link>
        );

        const addToCartButton = (
            <button
                onClick={handleAddToCart}
                disabled={cartStatus === 'loading' || cartStatus === 'success' || cartStatus === 'already_in_cart'}
                className={`px-4 py-3 md:px-7 md:py-4 text-base md:text-xl w-full text-white transition-colors flex items-center justify-center gap-3 ${cartStatus === 'success'
                    ? 'bg-green-500 hover:bg-green-600'
                    : cartStatus === 'error'
                        ? 'bg-red-500 hover:bg-red-600'
                        : cartStatus === 'already_in_cart'
                            ? 'bg-gray-500 cursor-not-allowed'
                            : 'bg-[#F37321] hover:bg-[#e5651c]'
                    }`}
            >
                {cartStatus === 'loading' ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : cartStatus === 'success' ? (
                    <div className="flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        Added to Cart
                    </div>
                ) : cartStatus === 'error' ? (
                    <div className="flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        {errorMessage || 'Click to Retry'}
                    </div>
                ) : cartStatus === 'already_in_cart' ? (
                    <div className="flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Already in Cart
                    </div>
                ) : (
                    'Add to Cart'
                )}
            </button>
        );

        // const shareProfileButton = (
        //     <button className="px-4 py-3 md:px-7 md:py-4 text-base md:text-xl border-[#2C3E42] w-full text-[#2C3E42] border">
        //         Share Profile
        //     </button>
        // );

        if (isInfluencerView) {
            if (!isPurchased) {
                return addToCartButton;
            }
            return (
                <>
                    {cvButton}
                    {chatButton}
                </>
            );
        }

        return (
            <>
                {cvButton}
                {/* {shareProfileButton} */}
            </>
        );
    };

    return (
        <div className="w-full z-10 max-w-[90rem] h-full mx-auto gap-4 border-[#696979] border bg-white mt-24 sm:mt-36 flex flex-col lg:flex-row justify-center items-center lg:items-start relative">
            {!isInfluencerView && user?.role === 'influencer' && !isLoading && (
                <EditProfileDialog influencerData={influencerData} onSave={handleProfileUpdate} />
            )}
            {isInfluencerView && !isPurchased && !isUser && !isLoading && (
                <button
                    onClick={handleWishlistToggle}
                    disabled={loadingStates[influencerData?.influencerId || 0]}
                    className="absolute cursor-pointer top-4 right-4 z-20 p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    {loadingStates[influencerData?.influencerId || 0] ? (
                        <svg className="animate-spin h-6 w-6 text-[#F37321]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : (
                        <Heart
                            className={`w-6 h-6 text-[#F37321] ${isInWishlist ? "fill-[#F37321]" : "fill-none"}`}
                        />
                    )}
                </button>
            )}
            <div className="relative w-full lg:w-auto">
                {isLoading ? (
                    <div className="h-48 sm:h-64 md:h-[380px] aspect-square w-auto bg-gray-200 animate-pulse rounded"></div>
                ) : (
                    <div className="relative h-48 sm:h-64 md:h-[442px] aspect-square mx-auto">
                        <Image
                            src={bannerUrl || "/Profile/Profileshow.png"}
                            className="object-cover h-full w-full"
                            alt="Profile Picture"
                            width={380}
                            height={380}
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = "/Profile/Profileshow.png";
                            }}
                        />
                        {!isPurchased && (
                            <div className="absolute inset-0 bg-white bg-opacity-70 backdrop-blur-sm flex flex-col items-center justify-center">
                                {/* <div className="absolute inset-0 h-full w-full flex items-center justify-center backdrop-blur-sm z-10">
                                    <svg width="115" height="115" viewBox="0 0 115 115" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M19.1665 105.417V39.0519H34.7394V27.5519C34.7394 21.2549 36.9598 15.8872 41.4006 11.4489C45.8413 7.01065 51.212 4.7915 57.5125 4.7915C63.8131 4.7915 69.1795 7.01065 73.6118 11.4489C78.0441 15.8872 80.2603 21.2549 80.2603 27.5519V39.0519H95.8332V105.417H19.1665ZM57.52 81.4582C60.0621 81.4582 62.2316 80.5785 64.0285 78.819C65.8254 77.0596 66.7238 74.9445 66.7238 72.4738C66.7238 70.078 65.8186 67.9017 64.0084 65.9451C62.1981 63.9886 60.0219 63.0103 57.4797 63.0103C54.9376 63.0103 52.7681 63.9886 50.9712 65.9451C49.1743 67.9017 48.2759 70.0979 48.2759 72.5337C48.2759 74.9695 49.181 77.0658 50.9913 78.8228C52.8016 80.5797 54.9778 81.4582 57.52 81.4582ZM41.9269 39.0519H73.0728V27.5519C73.0728 23.2261 71.5601 19.5492 68.5348 16.5211C65.5094 13.493 61.8358 11.979 57.514 11.979C53.1921 11.979 49.5137 13.493 46.479 16.5211C43.4443 19.5492 41.9269 23.2261 41.9269 27.5519V39.0519Z" fill="#506569" />
                                    </svg>
                                </div> */}
                                <Image src="/Hidden/hiddenProfile.png" alt="Profile" width={200} height={200} className="h-48 sm:h-64 md:h-[442px] aspect-square w-full" />
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex w-full flex-col justify-between my-auto h-full gap-4 md:gap-0 items-center p-4">
                <div className="w-full flex flex-col justify-start items-start gap-4 md:gap-8">
                    <div className="w-full flex-row flex justify-between items-start">
                        <div className="flex justify-start flex-col gap-y-2 md:gap-y-4 items-start w-full">
                            <div className="flex flex-col md:flex-row md:items-center gap-2 sm:gap-3">
                                {isLoading ? (
                                    <>
                                        <div className="h-8 sm:h-12 w-48 sm:w-64 bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-6 sm:h-8 w-24 sm:w-32 bg-gray-200 animate-pulse rounded-full"></div>
                                    </>
                                ) : (
                                    <>
                                        <div className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl text-[#696979] uppercase font-semibold font-big-shoulder truncate break-words">
                                            {!isPurchased ? (<div className="relative text-black/40"><span className="absolute inset-0 backdrop-blur-md h-full w-full"></span>John Doe</div>) : (influencerData?.fullName || "Anonymous")}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {influencerData?.category.split(',').map((platform: string, index: number) => (
                                                <div key={index} className="px-2 sm:px-3 py-1 flex items-center gap-2 sm:py-1 md:px-4 md:py-1  text-blue-700 font-medium text-xs sm:text-base md:text-2xl capitalize border-1 border-black ">
                                                    {platform.trim()} Influencer <BadgeCheck className="fill-blue-700 text-white" />
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
                                {isLoading ? (
                                    <>
                                        <div className="h-4 sm:h-6 w-36 sm:w-48 bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-6 sm:h-8 w-24 sm:w-32 bg-gray-200 animate-pulse rounded"></div>
                                    </>
                                ) : (
                                    <>
                                        <div className="text-base sm:text-lg md:text-xl font-medium  text-[#696979]">
                                            {!isPurchased ? (<div className="relative text-black/40"><span className="absolute inset-0 backdrop-blur-md h-full w-full"></span>John Doe</div>) : (`@${userData?.username}` || "N/A")}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {youtubeConnected && isPurchased && (
                                                <div className="flex items-center gap-1 px-2 py-1 md:px-3 md:py-1 bg-red-50 text-red-600 rounded-md border border-red-200 text-xs md:text-sm font-medium">
                                                    <svg className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-red-500 fill-current" viewBox="0 0 24 24">
                                                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                                    </svg>
                                                    YouTube Connected
                                                </div>
                                            )}
                                            {metaConnected && isPurchased && (
                                                <div className="flex items-center gap-1 px-2 py-1 md:px-3 md:py-1 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-600 rounded-md border border-purple-200 text-xs md:text-sm font-medium">
                                                    <svg className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-purple-500 fill-current" viewBox="0 0 24 24">
                                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                                    </svg>
                                                    Instagram Connected
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>

                            <hr className="border-[0.5px] border-[#D9D9D9] w-full" />

                            <div className="mt-2 md:mt-4">
                                {isLoading ? (
                                    <div className="flex flex-wrap gap-2">
                                        <div className="h-6 sm:h-8 w-20 sm:w-24 bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-6 sm:h-8 w-20 sm:w-24 bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-6 sm:h-8 w-20 sm:w-24 bg-gray-200 animate-pulse rounded"></div>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {influencerData?.niche?.toString().split(',').map((niche: string, index: number) => (
                                            <span key={index} className="px-2 sm:px-3 py-1 border border-black text-xs sm:text-sm">
                                                {niche}
                                            </span>
                                        )) || <span className="text-gray-700 text-xs sm:text-sm">No Niches available</span>}
                                    </div>
                                )}
                            </div>

                            <div className="mt-2 md:mt-4 w-full">
                                {isLoading ? (
                                    <div className="space-y-2">
                                        <div className="h-3 sm:h-4 w-full bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-3 sm:h-4 w-3/4 bg-gray-200 animate-pulse rounded"></div>
                                    </div>
                                ) : (
                                    <div className="text-gray-700  text-xs sm:text-sm md:text-base">
                                        {/* {!isPurchased ? <Image src="/Hidden/hiddenName.png" alt="Profile" width={224} height={48} /> : (influencerData?.bio || "No bio available")} */}
                                        {/* <div className="w-full h-full bg-[#F1F7F8] rounded-md flex items-center p-4 sm:p-6 gap-3 sm:gap-4"> */}
                                        {isInfluencerView ? (
                                            !isPurchased ? (
                                                <div className="flex flex-col gap-1">
                                                    <div className="text-xl text-gray-600">
                                                        Followers
                                                    </div>
                                                    <div className="flex-1 flex items-center">
                                                        <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-700 leading-none mb-1 font-big-shoulder">
                                                            {formatNumber(influencerData?.followerCount || 0)}
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-full h-full bg-[#F1F7F8] rounded-md flex items-center p-4 sm:p-6 gap-3 sm:gap-4">
                                                    <div className="w-10 h-10 bg-yellow-300 rounded-full flex items-center justify-center flex-shrink-0">
                                                        <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
                                                    </div>
                                                    <div className="flex-1 flex gap-2 items-center">
                                                        <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-700 leading-none mb-1 font-big-shoulder">
                                                            {influencerData?.user?.profileView || 0}
                                                        </div>
                                                        <div className="text-sm sm:text-base text-gray-500 leading-tight">
                                                            People viewed your profile in the last {"1 week"}
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        ) : null}

                                        {!isInfluencerView && <div className="text-gray-700 text-xs sm:text-sm py-8 md:text-base">{influencerData?.bio || "No bio available"}</div>}

                                        {/* </div> */}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row justify-start items-start w-full gap-3 md:gap-5 mt-3 md:mt-5">
                    {isLoading ? (
                        <div className="flex gap-3 w-full">
                            <div className="h-10 sm:h-12 w-full bg-gray-200 animate-pulse rounded"></div>
                            <div className="h-10 sm:h-12 w-full bg-gray-200 animate-pulse rounded"></div>
                        </div>
                    ) : (
                        renderButtons()
                    )}
                </div>
            </div>
        </div>
    );
};

interface StatsGridProps {
    channelAnalytics: YouTubeChannelResponse['data'] | YouTubeData | null;
    instagramMetrics: any | MetaData | null;
    influencerData: Influencer | null;
    hasYouTube: boolean;
    hasMeta: boolean;
}

const StatsGrid: React.FC<StatsGridProps> = ({ channelAnalytics, instagramMetrics, influencerData, hasYouTube, hasMeta }) => {
    // Priority: YouTube over Instagram for follower count and engagement
    const followerCount = hasYouTube && channelAnalytics?.channel?.statistics?.subscriberCount
        ? channelAnalytics.channel.statistics.subscriberCount
        : hasMeta && (instagramMetrics?.accountMetrics?.followersCount || instagramMetrics?.followersCount)
            ? (instagramMetrics?.accountMetrics?.followersCount || instagramMetrics?.followersCount)
            : influencerData?.followerCount || 0;

    const engagementRate = hasYouTube && channelAnalytics?.engagementRate
        ? `${channelAnalytics.engagementRate}%`
        : hasMeta && (instagramMetrics?.engagementMetrics?.averageEngagementRate || instagramMetrics?.averageEngagementRate)
            ? `${instagramMetrics?.engagementMetrics?.averageEngagementRate || instagramMetrics?.averageEngagementRate}%`
            : 'N/A';

    return (
        <div className="relative grid grid-cols-2 lg:grid-cols-3 items-center w-full max-w-[90rem] mx-auto lg:border-[0.5px] border-[#6B6B6B]">
            <div className="flex flex-col justify-start items-start border border-r-black px-3 sm:px-4 py-2 sm:py-3 md:py-5">
                <p className="text-gray-600  text-xs sm:text-sm md:text-base">Followers</p>
                <p className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold font-big-shoulder">
                    {formatNumber(followerCount)}
                </p>
            </div>

            <div className="flex flex-col justify-start items-start border border-r-black px-3 sm:px-4 py-2 sm:py-3 md:py-5">
                <p className="text-gray-600  text-xs sm:text-sm md:text-base">Base Fare</p>
                <p className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold font-big-shoulder">
                    ₹{formatNumber(influencerData?.baseFare || 0)}
                </p>
            </div>

            <div className="flex flex-col justify-start items-start border border-r-black px-3 sm:px-4 py-2 sm:py-3 md:py-5">
                <p className="text-gray-600  text-xs sm:text-sm md:text-base">Engagement Rate</p>
                <p className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold font-big-shoulder">
                    {engagementRate}
                </p>
            </div>
        </div>
    );
};

const CollaboratedBrands = ({ collaborations }: { collaborations: Influencer['collaborations'] }) => {
    if (!collaborations || collaborations.length === 0) return null;

    return (
        <div className="w-full max-w-[90rem] mx-auto mt-8">
            <h2 className="text-2xl font-semibold mb-6 font-big-shoulder">Collaborated Brands</h2>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {collaborations.map((brand, index) => (
                    <div key={index} className="flex flex-col items-center border p-3 aspect-square border-black">
                        <div className="w-full h-[60%] overflow-hidden mb-3">
                            <Image
                                src={brand.logo || "/brandShow.png"}
                                alt={brand.name}
                                width={200}
                                height={200}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/brandShow.png";
                                }}
                            />
                        </div>
                        <p
                            className="text-left text-xl w-full uppercase font-medium text-gray-800 truncate"
                            title={brand.name}
                        >
                            {brand.name}
                        </p>
                        <p
                            className="text-gray-500 text-left w-full truncate"
                            title={brand.username.length > 15 ? brand.username : ''}
                        >
                            @{brand.username.length > 15 ? brand.username.substring(0, 15) + '...' : brand.username}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ProfileView: React.FC<ProfileViewProps> = ({ userData: propUserData, youtubeChannel: propYoutubeChannel, isInfluencerView, influencerId }) => {
    const { userData: hookUserData, isLoading: userLoading, fetchUserData } = useUser();
    const { youtubeChannel: hookYoutubeChannel, instagramMetrics, isLoading: socialLoading, fetchYouTubeChannel, fetchInstagramMetrics, reset } = useSocial();
    const {
        influencer,
        loading: influencerLoading,
    } = useViewInfluencer(influencerId || 0);

    const userData = isInfluencerView
        ? influencer?.user || null
        : (propUserData || hookUserData || null);

    // For own profile view only - influencer view uses data from API response
    const youtubeChannel = isInfluencerView
        ? null
        : (propYoutubeChannel || hookYoutubeChannel);

    const isLoading = isInfluencerView
        ? influencerLoading
        : (userLoading || socialLoading);

    // Reset social store when switching to influencer view to prevent showing current user's data
    useEffect(() => {
        if (isInfluencerView) {
            reset();
        }
    }, [isInfluencerView, influencerId, reset]);

    // Only fetch user data and social data for own profile view - completely separate from influencer view
    useEffect(() => {
        if (!isInfluencerView) {
            fetchUserData();
        }
    }, [isInfluencerView, fetchUserData]);

    // Fetch social media data only for own profile view - never for influencer view
    useEffect(() => {
        // Extra safety check to ensure this never runs for influencer view
        if (isInfluencerView) return;

        if (userData) {
            const hasYouTube = !!userData.youtubeAccessToken;
            const hasMeta = !!userData.metaAccessToken;

            if (hasYouTube) {
                // If YouTube is connected, fetch YouTube data (priority)
                fetchYouTubeChannel();
            } else if (hasMeta) {
                // If only Meta is connected, fetch Instagram data
                fetchInstagramMetrics();
            }
        }
    }, [isInfluencerView, userData, fetchYouTubeChannel, fetchInstagramMetrics]);

    const getYoutubeAccessToken = () => {
        if (!userData) return null;
        return userData.youtubeAccessToken || null;
    };

    const getMetaAccessToken = () => {
        if (!userData) return null;
        return userData.metaAccessToken || null;
    };

    const getYoutubeConnectedStatus = () => {
        if (isInfluencerView) {
            // For influencer view, check if youtubeData exists
            return !!influencer?.youtubeData;
        } else {
            // For own profile view, check access token
            return !!getYoutubeAccessToken();
        }
    };

    const getMetaConnectedStatus = () => {
        if (isInfluencerView) {
            // For influencer view, check if metaData exists
            return !!influencer?.metaData;
        } else {
            // For own profile view, check access token
            return !!getMetaAccessToken();
        }
    };

    const getInfluencerData = () => {
        if (!userData) return null;
        return isInfluencerView ? influencer : userData.influencer || null;
    };

    const influencerData = getInfluencerData();
    const isInfluencerPurchased = isInfluencerView ? influencer?.isPurchased : true;

    return (
        <div className="w-full max-w-[90rem] mx-auto relative flex flex-col justify-start items-center z-20">
            <div className="relative w-full px-2 sm:px-6 space-y-6 sm:space-y-8 pb-6 sm:pb-10">
                <ProfileHeader
                    coverImage={influencerData?.coverImage || null}
                    isInfluencerView={isInfluencerView}
                    isPurchased={isInfluencerPurchased}
                    isLoading={isLoading}
                />

                <div>
                    <ProfileCard
                        influencerData={influencerData}
                        userData={userData}
                        youtubeConnected={getYoutubeConnectedStatus()}
                        metaConnected={getMetaConnectedStatus()}
                        bannerUrl={isInfluencerPurchased ? influencerData?.profilePicture || null : null}
                        isLoading={isLoading}
                        isInfluencerView={isInfluencerView}
                        isPurchased={isInfluencerPurchased}
                    />
                </div>

                <StatsGrid
                    channelAnalytics={isInfluencerView ? (influencer?.youtubeData || null) : youtubeChannel}
                    instagramMetrics={isInfluencerView ? (influencer?.metaData || null) : instagramMetrics}
                    influencerData={influencerData}
                    hasYouTube={isInfluencerView ? !!influencer?.youtubeData : !!youtubeChannel}
                    hasMeta={isInfluencerView ? !!influencer?.metaData : !!instagramMetrics}
                />

                {influencerData?.collaborations && (
                    <CollaboratedBrands collaborations={influencerData.collaborations} />
                )}

                {isLoading ? (
                    <div className="w-full h-64 sm:h-96 flex items-center justify-center">
                        <div className="w-8 h-8 sm:w-12 sm:h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <>
                        {/* Show analytics based on what we actually fetched */}
                        {isInfluencerView ? (
                            // For influencer view, check which data is available and pass as props
                            influencer?.youtubeData ? (
                                <AnalyticsDashboard youtubeData={influencer.youtubeData} />
                            ) : influencer?.metaData ? (
                                <MetaAnalyticsDashboard metaData={influencer.metaData} />
                            ) : (
                                <AnalyticsDashboard youtubeData={null} />
                            )
                        ) : (
                            // For own profile view, use hooks (existing behavior)
                            youtubeChannel ? (
                                <AnalyticsDashboard />
                            ) : instagramMetrics ? (
                                <MetaAnalyticsDashboard />
                            ) : (
                                <AnalyticsDashboard />
                            )
                        )}
                    </>
                )}

                {isInfluencerView && (
                    isLoading ? (
                        <div className="w-full h-64 sm:h-96 flex items-center justify-center">
                            <div className="w-8 h-8 sm:w-12 sm:h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        <Carousel />
                    )
                )}
            </div>
        </div>
    );
};

export default ProfileView;