import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { BrandVerificationForm } from './components/BrandVerificationForm';
import { YouTubeAuthForm } from './components/YouTubeAuthForm';
import { UserOnboarding } from './components/UserOnboarding';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, X } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

interface UserVerificationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type UserType = 'brand' | 'user' | 'influencer' | null;

export const UserVerificationModal: React.FC<UserVerificationModalProps> = ({ isOpen, onClose }) => {
    const searchParams = useSearchParams();
    const { user } = useAuthStore();
    const hasCompletedOnboarding = user?.hasCompletedOnboarding;
    const [userType, setUserType] = useState<UserType>(() => {
        // Set initial user type based on URL parameters and localStorage
        if (typeof window !== 'undefined') {
            const code = searchParams.get('code');
            const state = searchParams.get('state');
            const isYouTubeAuthPending = localStorage.getItem('youtube_auth_pending') === 'true';
            if ((code && state) || isYouTubeAuthPending) {
                return 'influencer';
            }
        }
        return null;
    });
    const [hoverState, setHoverState] = useState<UserType>(null);
    const [isDialogShowing, setIsDialogShowing] = useState(false);

    useEffect(() => {
        // Update user type if we detect YouTube auth parameters
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const isYouTubeAuthPending = typeof window !== 'undefined' && localStorage.getItem('youtube_auth_pending') === 'true';
        
        if ((code && state) || isYouTubeAuthPending) {
            setUserType('influencer');
        }
    }, [searchParams]);

    useEffect(() => {
        if (hasCompletedOnboarding && userType === 'user') {
            onClose();
        }
    }, [hasCompletedOnboarding, userType, onClose]);

    if (!isOpen) return null;

    const handleUserTypeSelection = (type: UserType) => {
        setUserType(type);
    };

    const handleRestart = () => {
        setUserType(null);
        // Clear YouTube auth pending state when restarting
        if (typeof window !== 'undefined') {
            localStorage.removeItem('youtube_auth_pending');
        }
    };

    const handleClose = () => {
        if (!userType) {
            // If no user type selected, just show UserOnboarding
            setUserType('user');
        } else {
            // If already in a specific flow, close the modal
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-lg bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto hide-scrollbar relative">
                {/* Close button - only show on user selection screen */}
                {(hasCompletedOnboarding && !userType) && (
                    <button
                        onClick={handleClose}
                        className="absolute cursor-pointer top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
                        aria-label="Close modal"
                    >
                        <X className="w-6 h-6" />
                    </button>
                )}

                {(userType === 'influencer' || userType === 'brand') && !isDialogShowing && (
                    <button
                        onClick={handleRestart}
                        className="absolute cursor-pointer flex items-center gap-1 border border-black/40 top-4 left-4 p-1 hover:bg-gray-100 transition-colors duration-200"
                        aria-label="Close modal"
                    >
                        <ArrowLeft className="w-6 h-6" /> Back
                    </button>
                )}

                {!userType ? (
                    // User type selection screen
                    <div className="text-center">
                        <h2 className="text-4xl font-medium text-[#515162] font-big-shoulder mb-6">WHICH PATH WILL YOU CHOOSE?</h2>
                        <p className="text-gray-600 mb-8 max-w-lg mx-auto">Select your journey through our platform and unlock a tailored experience designed just for you.</p>

                        <div className="flex flex-col sm:grid sm:grid-cols-3 gap-8 justify-center items-stretch">
                            {/* Brand Option */}
                            <div
                                className={`flex flex-col items-center gap-4 p-6 rounded-lg transition-all duration-300 justify-between ${hoverState === 'brand' ? 'bg-gray-50 transform scale-105' : ''}`}
                                onMouseEnter={() => setHoverState('brand')}
                                onMouseLeave={() => setHoverState(null)}
                            >
                                <div className="relative w-48 h-48 overflow-hidden rounded-full">
                                    <Image
                                        src="/Brand.webp"
                                        alt="Brand"
                                        fill
                                        className={`object-cover transition-transform duration-300 ${hoverState === 'brand' ? 'scale-110' : ''}`}
                                    />
                                    <div className={`absolute inset-0 pointer-events-none transition-colors duration-200 ${hoverState === 'brand' ? 'bg-[rgba(44,62,66,0.1)]' : ''}`} />
                                </div>
                                <h3 className="text-2xl font-medium text-[#2C3E42] mt-2">Brand Creator</h3>
                                <p className="text-gray-600 text-sm mb-4">Showcase your products and connect with your audience</p>
                                <button
                                    onClick={() => handleUserTypeSelection('brand')}
                                    className={`px-8 py-4 w-full font-big-shoulder bg-transparent cursor-pointer text-[#1a2528] hover:text-white border-[#1a2528] border-2 hover:bg-[#1a2528] transition-all duration-300 rounded ${hoverState === 'brand' ? 'shadow-lg' : ''}`}
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                            <path d="M20 7h-8.586L9.707 5.293A1 1 0 0 0 9 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        I&apos;m a Brand
                                    </span>
                                </button>
                            </div>

                            {/* User Option */}
                            <div
                                className={`flex flex-col items-center gap-4 p-6 rounded-lg transition-all duration-300 ${hoverState === 'user' ? 'bg-gray-50 transform scale-105' : ''}`}
                                onMouseEnter={() => setHoverState('user')}
                                onMouseLeave={() => setHoverState(null)}
                            >
                                <div className="relative w-48 h-48 overflow-hidden rounded-full">
                                    <Image
                                        src="/User.png"
                                        alt="User"
                                        fill
                                        className={`object-cover transition-transform duration-300 ${hoverState === 'user' ? 'scale-110' : ''}`}
                                    />
                                    <div className={`absolute inset-0 pointer-events-none transition-colors duration-200 ${hoverState === 'user' ? 'bg-[rgba(243,115,33,0.1)]' : ''}`} />
                                </div>
                                <h3 className="text-2xl font-medium text-[#F37321] mt-2">Platform Explorer</h3>
                                <p className="text-gray-600 text-sm mb-4">Discover new products and engage with your favorite brands</p>
                                <button
                                    onClick={() => handleUserTypeSelection('user')}
                                    className={`px-8 py-4 font-big-shoulder w-full border-2 border-[#2C3E42] cursor-pointer text-[#2C3E42] hover:bg-[#2C3E42] hover:text-white transition-all duration-300 rounded ${hoverState === 'user' ? 'shadow-lg' : ''}`}
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <circle cx="12" cy="7" r="4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        I&apos;m a User
                                    </span>
                                </button>
                            </div>

                            {/* Influencer Option */}
                            <div
                                className={`flex flex-col items-center gap-4 p-6 rounded-lg justify-between transition-all duration-300 ${hoverState === 'influencer' ? 'bg-gray-50 transform scale-105' : ''}`}
                                onMouseEnter={() => setHoverState('influencer')}
                                onMouseLeave={() => setHoverState(null)}
                            >
                                <div className="relative w-48 h-48 overflow-hidden rounded-full">
                                    <Image
                                        src="/Influencer.png"
                                        alt="Influencer"
                                        fill
                                        className={`object-cover transition-transform duration-300 ${hoverState === 'influencer' ? 'scale-110' : ''}`}
                                    />
                                    <div className={`absolute inset-0 pointer-events-none transition-colors duration-200 ${hoverState === 'influencer' ? 'bg-[rgba(74,144,226,0.1)]' : ''}`} />
                                </div>
                                <h3 className="text-2xl font-medium text-[#4A90E2] mt-2">Content Creator</h3>
                                <p className="text-gray-600 text-sm mb-4">Share your creativity and connect with brands</p>
                                <button
                                    onClick={() => handleUserTypeSelection('influencer')}
                                    className={`px-8 py-4 w-full font-big-shoulder bg-transparent cursor-pointer text-[#1a2528] hover:text-white border-[#1a2528] border-2 hover:bg-[#1a2528] transition-all duration-300 rounded ${hoverState === 'brand' ? 'shadow-lg' : ''}`}
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                            <path d="M23 7l-7 5 7 5V7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        I&apos;m an Influencer
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                ) : userType === 'brand' ? (
                    <BrandVerificationForm onClose={onClose} onRestart={handleRestart} />
                ) : userType === 'influencer' ? (
                    <YouTubeAuthForm onClose={onClose} onRestart={handleRestart} onShowDialog={setIsDialogShowing} />
                ) : (
                    <UserOnboarding onClose={onClose} />
                )}
            </div>
        </div>
    );
};