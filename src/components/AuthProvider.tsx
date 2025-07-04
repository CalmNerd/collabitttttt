'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { UserVerificationModal } from './shared/user-onboarding/UserVerificationModal';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [showUserVerificationModal, setShowUserVerificationModal] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token, isAuthenticated, isLoading } = useAuthStore();
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  useEffect(() => {
    // Don't do anything while loading
    if (isLoading) {
      return;
    }

    // Check if we're returning from YouTube auth
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const isYouTubeAuthPending = typeof window !== 'undefined' && localStorage.getItem('youtube_auth_pending') === 'true';

    // If we have user and either they haven't completed onboarding or we're in YouTube auth flow
    if (user) {
      const userOnboarding = user.hasCompletedOnboarding;
      const isYouTubeCallback = Boolean(code && state);
      const shouldShowModal = (!userOnboarding && !isAuthPage) || isYouTubeCallback || isYouTubeAuthPending;
      setShowUserVerificationModal(shouldShowModal);

      // If we have code and state but no pending flag, something went wrong - clean up
      if (code && state && !isYouTubeAuthPending) {
        localStorage.removeItem('youtube_auth_pending');
      }
    }
  }, [pathname, isAuthenticated, token, user, router, isLoading, isAuthPage, searchParams]);

  const handleClose = () => {
    // Clear any pending YouTube auth state when closing the modal
    localStorage.removeItem('youtube_auth_pending');
    setShowUserVerificationModal(false);
  };

  return <>
    {children}
    {showUserVerificationModal && <UserVerificationModal
      isOpen={showUserVerificationModal}
      onClose={handleClose}
    />
    }
  </>;
}

// Hook to get auth status easily in components
export function useAuthStatus() {
  const { user, token, isAuthenticated, isLoading } = useAuthStore();

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    role: user?.role
  };
}