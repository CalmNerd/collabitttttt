import React, { useEffect, useState } from 'react';
import { useYouTubeAuth } from '@/hooks/useYouTubeAuth';
import { useMetaAuth } from '@/hooks/useMetaAuth';
import { useOnboarding } from '@/hooks/useOnboarding';
import Confetti from 'react-confetti';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

interface YouTubeAuthFormProps {
    onRestart: () => void;
    onClose: () => void;
    onShowDialog?: (isShowing: boolean) => void;
}

export const YouTubeAuthForm: React.FC<YouTubeAuthFormProps> = ({ onRestart, onClose, onShowDialog }) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showConfetti, setShowConfetti] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [dialogMessage, setDialogMessage] = useState('');
    const [isProcessingCallback, setIsProcessingCallback] = useState(false);
    const { isLoading, error, initiateAuth, handleCallback } = useYouTubeAuth();
    const { 
        isLoading: isMetaLoading, 
        error: metaError, 
        initiateAuth: initiateMetaAuth, 
        handleCallback: handleMetaCallback 
    } = useMetaAuth();
    const { completeOnboarding } = useOnboarding();
    const { user } = useAuthStore();
    const role = user?.role;

    // Notify parent about dialog state changes
    useEffect(() => {
        onShowDialog?.(showDialog);
    }, [showDialog, onShowDialog]);

    useEffect(() => {
        const processOAuthCallback = async () => {
            // Prevent duplicate execution
            if (isProcessingCallback) return;
            
            const code = searchParams.get('code');
            const state = searchParams.get('state');
            const isYouTubeAuthPending = localStorage.getItem('youtube_auth_pending') === 'true';
            const isMetaAuthPending = localStorage.getItem('meta_auth_pending') === 'true';

            if (code && state && isYouTubeAuthPending) {
                setIsProcessingCallback(true);
                // Clear the pending flag immediately to prevent duplicate calls
                localStorage.removeItem('youtube_auth_pending');
                
                try {
                    const response = await handleCallback(code, state);

                    // Always complete onboarding regardless of YouTube eligibility
                    await completeOnboarding();

                    if (response.success) {
                        setDialogMessage("Congratulations! You're now an influencer. You will be logged out to enable new features!!");
                        setShowConfetti(true);
                    } else if (response.isSubscriberError) {
                        setDialogMessage('Your channel must have at least 1,000 subscribers to be eligible as an influencer.');
                    }
                    setShowDialog(true);
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Failed to authenticate with YouTube';
                    setDialogMessage(errorMessage);
                    setShowDialog(true);
                } finally {
                    setIsProcessingCallback(false);
                }
            } else if (code && state && isMetaAuthPending) {
                setIsProcessingCallback(true);
                // Clear the pending flag immediately to prevent duplicate calls
                localStorage.removeItem('meta_auth_pending');
                
                try {
                    const response = await handleMetaCallback(code, state);

                    // Always complete onboarding regardless of Meta connection status
                    await completeOnboarding();

                    if (response.success) {
                        setDialogMessage("Meta connected successfully. You will be logged out to enable new features!!");
                        setShowConfetti(true);
                    } else {
                        setDialogMessage(response.message || 'Failed to connect with Meta');
                    }
                    setShowDialog(true);
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Failed to authenticate with Meta';
                    setDialogMessage(errorMessage);
                    setShowDialog(true);
                } finally {
                    setIsProcessingCallback(false);
                }
            }
        };

        processOAuthCallback();
    }, [searchParams, handleCallback, handleMetaCallback, completeOnboarding, isProcessingCallback]);

    const handleClose = () => {
        setShowDialog(false);
        // Clean up any remaining localStorage items (in case of errors)
        localStorage.removeItem('youtube_auth_pending');
        localStorage.removeItem('meta_auth_pending');
        router.push(`/${role}`);
        router.refresh();
        onClose();
    };

    if (showDialog) {
        return (
            <div className="text-center">
                {showConfetti && <Confetti />}
                <div className="text-4xl mb-2 font-bold font-big-shoulder">
                    Welcome to Collabit!
                </div>
                <h2 className="text-xl font-medium mb-8">{dialogMessage}</h2>
                <button
                    onClick={handleClose}
                    className="px-8 py-3 bg-[#2C3E42] text-white rounded hover:bg-[#1a2528] transition-colors"
                >
                    Close
                </button>
            </div>
        );
    }

    return (
        <div className="text-center">
            <div className="flex items-center mb-8 mt-4 flex-col">
                <h2 className="text-4xl font-medium font-big-shoulder text-[#515162] w-full">Connect Your Social Media</h2>
            </div>
            <p className="text-gray-600 mb-12 max-w-lg mx-auto">Choose your preferred platform to continue</p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center max-w-lg mx-auto">
                <button
                    onClick={initiateMetaAuth}
                    disabled={isMetaLoading}
                    className="w-full font-big-shoulder sm:w-52 px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    {isMetaLoading ? 'Connecting...' : 'Connect with Instagram'}
                </button>

                <button
                    onClick={initiateAuth}
                    disabled={isLoading}
                    className="w-full font-big-shoulder cursor-pointer sm:w-52 px-8 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    {isLoading ? 'Connecting...' : 'Connect with YouTube'}
                </button>
            </div>

            {(error || metaError) && (
                <div className="mt-8 text-red-600">
                    {error || metaError}
                    <button
                        onClick={onRestart}
                        className="ml-4 text-[#2C3E42] font-big-shoulder underline hover:text-[#1a2528] cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
}; 