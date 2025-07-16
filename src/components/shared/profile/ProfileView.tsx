"use client";
import AnalyticsDashboard from "./AnalyticsDashboard";
import MetaAnalyticsDashboard from "./MetaAnalyticsDashboard";
import React, { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useSocial } from "@/hooks/useSocial";
import { BadgeCheck, Pencil } from 'lucide-react';
import { User } from "@/lib/types/auth";
import { useMarketplace } from "@/hooks/useMarketplace";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/stores/authStore";
import { usePathname, useRouter } from "next/navigation";
import { useViewInfluencer } from "@/hooks/useViewInfluencer";
import { Influencer } from "@/types/influencer";
import { formatNumber } from "@/lib/utils/validators";
import { YouTubeChannelResponse, UserMeResponse } from "@/lib/types/social";
import { YouTubeData, MetaData } from "@/lib/types/new-social";
import Carousel from "../business-matching-influencer/Carousel";
import { useInfluencerStore } from "@/stores/influencer";
import MultipleSelector from "@/components/ui/multiselect";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useUpload } from "@/hooks/useUpload";
import { Upload as UploadIcon } from 'lucide-react';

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

interface EditProfileDialogProps {
    influencerData: Influencer | null;
    onSave: () => void;
}

const EditProfileDialog: React.FC<EditProfileDialogProps> = ({ influencerData, onSave }) => {
    const router = useRouter();
    const [fullName, setFullName] = useState(influencerData?.fullName || '');
    const [bio, setBio] = useState(influencerData?.bio || '');
    const [niche, setNiche] = useState<{ value: string; label: string; }[]>(() => {
        const currentNiche = influencerData?.niche || [];
        return currentNiche.map((n: string) => ({ value: n, label: n }));
    });
    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [profilePicturePreview, setProfilePicturePreview] = useState<string>('');
    const [coverImagePreview, setCoverImagePreview] = useState<string>('');
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>('');
    const [validationErrors, setValidationErrors] = useState<{
        fullName?: string;
        bio?: string;
        profilePicture?: string;
        coverImage?: string;
    }>({});

    const { updateInfluencer } = useInfluencerStore();
    const { uploadFile } = useUpload();

    // Reset form data when modal opens/closes or when influencerData changes
    useEffect(() => {
        if (isOpen && influencerData) {
            setFullName(influencerData.fullName || '');
            setBio(influencerData.bio || '');
            setNiche(
                (influencerData.niche || []).map((n: string) => ({
                    value: n,
                    label: n
                }))
            );
            setProfilePicture(null);
            setCoverImage(null);
            setProfilePicturePreview('');
            setCoverImagePreview('');
            setError('');
            setValidationErrors({});
        }
    }, [isOpen, influencerData]);

    // Live validation
    const validateFullName = (value: string): string => {
        if (value.length === 0) return 'Full name is required';
        if (value.length > 70) return 'Full name must be 70 characters or less';
        return '';
    };

    const validateBio = (value: string): string => {
        if (value.length === 0) return 'Bio is required';
        if (value.length < 50) return 'Bio must be at least 50 characters';
        if (value.length > 150) return 'Bio must be 150 characters or less';
        return '';
    };

    const validateImage = (file: File): string => {
        const maxSize = 5 * 1024 * 1024; // 5MB
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        if (!allowedTypes.includes(file.type)) {
            return 'Please select a valid image file (JPEG, PNG, or WebP)';
        }
        if (file.size > maxSize) {
            return 'Image must be less than 5MB';
        }
        return '';
    };

    const handleFullNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFullName(value);
        const error = validateFullName(value);
        setValidationErrors(prev => ({ ...prev, fullName: error }));
    };

    const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setBio(value);
        const error = validateBio(value);
        setValidationErrors(prev => ({ ...prev, bio: error }));
    };

    const handleImageChange = (file: File | null, type: 'profilePicture' | 'coverImage') => {
        if (!file) {
            if (type === 'profilePicture') {
                setProfilePicture(null);
                setProfilePicturePreview('');
                setValidationErrors(prev => ({ ...prev, profilePicture: '' }));
            } else {
                setCoverImage(null);
                setCoverImagePreview('');
                setValidationErrors(prev => ({ ...prev, coverImage: '' }));
            }
            return;
        }

        const error = validateImage(file);
        if (error) {
            setValidationErrors(prev => ({ ...prev, [type]: error }));
            return;
        }

        setValidationErrors(prev => ({ ...prev, [type]: '' }));

        if (type === 'profilePicture') {
            setProfilePicture(file);
            setProfilePicturePreview(URL.createObjectURL(file));
        } else {
            setCoverImage(file);
            setCoverImagePreview(URL.createObjectURL(file));
        }
    };

    const nicheOptions: { value: string; label: string; }[] = [
        'Fashion', 'Beauty', 'Lifestyle', 'Technology',
        'Food', 'Travel', 'Fitness', 'Gaming', 'Education'
    ].map((n: string) => ({ value: n, label: n }));

    const hasValidationErrors = () => {
        return Object.values(validationErrors).some(error => error !== '');
    };

    const validateForm = () => {
        const errors = {
            fullName: validateFullName(fullName),
            bio: validateBio(bio),
            profilePicture: '',
            coverImage: ''
        };

        if (profilePicture) {
            errors.profilePicture = validateImage(profilePicture);
        }
        if (coverImage) {
            errors.coverImage = validateImage(coverImage);
        }

        setValidationErrors(errors);
        return !Object.values(errors).some(error => error !== '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!influencerData?.influencerId) return;

        if (!validateForm()) {
            return;
        }

        try {
            setIsLoading(true);
            setError('');

            const updateData: any = {
                fullName,
                bio,
                niche: niche.map(n => n.value)
            };

            // Upload images if provided
            if (profilePicture) {
                try {
                    const profilePictureResponse = await uploadFile(profilePicture);
                    updateData.profilePicture = profilePictureResponse.url;
                } catch {
                    throw new Error('Failed to upload profile picture');
                }
            }

            if (coverImage) {
                try {
                    const coverImageResponse = await uploadFile(coverImage);
                    updateData.coverImage = coverImageResponse.url;
                } catch {
                    throw new Error('Failed to upload cover image');
                }
            }

            await updateInfluencer(influencerData.influencerId, updateData);
            setIsOpen(false);
            // Call onSave to refresh data
            await onSave();
            // Refresh the page
            router.refresh();
        } catch (error) {
            console.error('Failed to update profile:', error);
            setError(error instanceof Error ? error.message : 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <button className="absolute cursor-pointer top-4 right-4 p-2 rounded-full bg-white hover:bg-gray-100 transition-colors">
                    <Pencil className="w-4 h-4 text-orange-500" />
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto bg-white border border-orange-200">
                <DialogHeader>
                    <DialogTitle className="text-orange-500 text-xl font-semibold">Edit Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    {/* Full Name */}
                    <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-orange-500 font-medium">Full Name</Label>
                        <Input
                            id="fullName"
                            value={fullName}
                            onChange={handleFullNameChange}
                            placeholder="Enter your full name"
                            disabled={isLoading}
                            className={`focus:border-orange-500 focus:ring-orange-500 ${validationErrors.fullName ? 'border-red-500' : 'border-orange-200'}`}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.fullName && (
                                <span className="text-red-500">{validationErrors.fullName}</span>
                            )}
                            <span className={`ml-auto ${fullName.length > 70 ? 'text-red-500' : 'text-gray-500'}`}>
                                {fullName.length}/70
                            </span>
                        </div>
                    </div>

                    {/* Niche */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Niche</Label>
                        <MultipleSelector
                            value={niche}
                            onChange={setNiche}
                            defaultOptions={nicheOptions}
                            options={nicheOptions}
                            placeholder="Select your niches"
                            disabled={isLoading}
                            className="border-orange-200 focus:border-orange-500"
                        />
                    </div>

                    {/* Bio */}
                    <div className="space-y-2">
                        <Label htmlFor="bio" className="text-orange-500 font-medium">Bio</Label>
                        <textarea
                            id="bio"
                            value={bio}
                            onChange={handleBioChange}
                            placeholder="Tell us about yourself (50-150 characters)"
                            className={`w-full min-h-[100px] p-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed focus:border-orange-500 focus:ring-orange-500 ${validationErrors.bio ? 'border-red-500' : 'border-orange-200'
                                }`}
                            disabled={isLoading}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.bio && (
                                <span className="text-red-500">{validationErrors.bio}</span>
                            )}
                            <span className={`ml-auto ${bio.length < 50 || bio.length > 150 ? 'text-red-500' : 'text-gray-500'}`}>
                                {bio.length}/150 (min: 50)
                            </span>
                        </div>
                    </div>

                    {/* Profile Picture */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Profile Picture</Label>
                        <div
                            className={`relative w-32 h-32 mx-auto border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition-colors ${validationErrors.profilePicture ? 'border-red-500' : 'border-orange-300'
                                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => !isLoading && document.getElementById('profilePicture')?.click()}
                        >
                            {profilePicturePreview ? (
                                <Image
                                    src={profilePicturePreview}
                                    alt="Profile Picture Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : influencerData?.profilePicture ? (
                                <Image
                                    src={influencerData.profilePicture}
                                    alt="Current Profile Picture"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-2">
                                    <UploadIcon className="w-6 h-6 mx-auto text-orange-500 mb-1" />
                                    <span className="text-xs text-orange-500 font-medium">Upload Picture</span>
                                    <span className="text-xs text-gray-500 mt-1">Max 5MB</span>
                                </div>
                            )}
                            <input
                                id="profilePicture"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e.target.files?.[0] || null, 'profilePicture')}
                                disabled={isLoading}
                            />
                        </div>
                        {validationErrors.profilePicture && (
                            <span className="text-red-500 text-xs">{validationErrors.profilePicture}</span>
                        )}
                    </div>

                    {/* Cover Image */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Cover Image</Label>
                        <div
                            className={`relative w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition-colors ${validationErrors.coverImage ? 'border-red-500' : 'border-orange-300'
                                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => !isLoading && document.getElementById('coverImage')?.click()}
                        >
                            {coverImagePreview ? (
                                <Image
                                    src={coverImagePreview}
                                    alt="Cover Image Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : influencerData?.coverImage ? (
                                <Image
                                    src={influencerData.coverImage}
                                    alt="Current Cover Image"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                                    <UploadIcon className="w-8 h-8 mx-auto text-orange-500 mb-2" />
                                    <span className="text-sm text-orange-500 font-medium">Upload Cover Image</span>
                                    <span className="text-xs text-gray-500 mt-1">JPEG, PNG, WebP (Max 5MB)</span>
                                </div>
                            )}
                            <input
                                id="coverImage"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e.target.files?.[0] || null, 'coverImage')}
                                disabled={isLoading}
                            />
                        </div>
                        {validationErrors.coverImage && (
                            <span className="text-red-500 text-xs">{validationErrors.coverImage}</span>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isLoading || hasValidationErrors()}
                    >
                        {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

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

    useEffect(() => {
        if (influencerData?.isAddedToCart) {
            setCartStatus('already_in_cart');
        } else {
            setCartStatus('idle');
        }
    }, [influencerData?.isAddedToCart]);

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
            <Link className="w-full" href={`/${currentRole}/messages`}>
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
        <div className="w-full z-10 max-w-[90rem] h-full mx-auto gap-5 border-[#696979] border bg-white px-4 sm:px-5 mt-24 sm:mt-36 lg:px-10 py-6 sm:py-10 flex flex-col lg:flex-row justify-center items-center lg:items-start relative">
            {!isInfluencerView && user?.role === 'influencer' && !isLoading && (
                <EditProfileDialog influencerData={influencerData} onSave={handleProfileUpdate} />
            )}
            <div className="relative w-full lg:w-auto">
                {isLoading ? (
                    <div className="h-48 sm:h-64 md:h-[380px] aspect-square w-auto bg-gray-200 animate-pulse rounded"></div>
                ) : (
                    <div className="relative h-48 sm:h-64 md:h-[380px] aspect-square mx-auto">
                        <Image
                            src={bannerUrl || "/Profile/Profileshow.png"}
                            className="object-cover h-48 sm:h-64 md:h-[380px] aspect-square w-full"
                            alt="Profile Picture"
                            width={380}
                            height={380}
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = "/Profile/Profileshow.png";
                            }}
                        />
                        {!isPurchased && (
                            <div className="absolute inset-0 bg-white bg-opacity-70 backdrop-blur-sm flex flex-col items-center justify-center">
                                <Image src="/Hidden/hiddenProfile.png" alt="Profile" width={200} height={200}  className="h-48 sm:h-64 md:h-[380px] aspect-square w-full"/>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex w-full flex-col justify-between h-full gap-4 md:gap-0 items-start mt-4 sm:mt-5 lg:mt-0">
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
                                        <p className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl uppercase font-semibold font-big-shoulder break-words">
                                            {!isPurchased ? <Image src="/Hidden/hiddenName.png" alt="Profile" width={224} height={40} /> : (influencerData?.fullName || "N/A")}
                                        </p>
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
                                        <p className="text-base sm:text-lg md:text-xl font-medium  text-[#696979]">
                                            {!isPurchased ? <Image src="/Hidden/hiddenName.png" alt="Profile" width={224} height={40} /> : (`@${userData?.username}` || "N/A")}
                                        </p>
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
                                    <div className="space-y-2">
                                        <div className="h-3 sm:h-4 w-full bg-gray-200 animate-pulse rounded"></div>
                                        <div className="h-3 sm:h-4 w-3/4 bg-gray-200 animate-pulse rounded"></div>
                                    </div>
                                ) : (
                                    <p className="text-gray-700  text-xs sm:text-sm md:text-base">
                                        {!isPurchased ? <Image src="/Hidden/hiddenName.png" alt="Profile" width={224} height={48} /> : (influencerData?.bio || "No bio available")}
                                    </p>
                                    // <div className="w-full h-full bg-slate-50 rounded-lg flex items-center p-4 sm:p-6 gap-3 sm:gap-4">
                                    //     <div className="w-10 h-10 bg-yellow-300 rounded-full flex items-center justify-center flex-shrink-0">
                                    //         <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
                                    //     </div>
                                    //     <div className="flex-1 flex gap-2 items-center">
                                    //         <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-700 leading-none mb-1 font-big-shoulder">
                                    //             {142}
                                    //         </div>
                                    //         <div className="text-sm sm:text-base text-gray-500 leading-tight">
                                    //             People viewed your profile in the last {"1 week"}
                                    //         </div>
                                    //     </div>
                                    // </div>
                                )}
                            </div>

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
            <div className="relative w-full px-2 sm:px-4 space-y-6 sm:space-y-8 pb-6 sm:pb-10">
                <ProfileHeader
                    coverImage={influencerData?.coverImage || null}
                    isInfluencerView={isInfluencerView}
                    isPurchased={isInfluencerPurchased}
                    isLoading={isLoading}
                />

                <div className="px-4 sm:px-8">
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