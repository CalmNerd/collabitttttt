import { useUserStore } from '@/stores/userStore';
import { useUser } from '@/hooks/useUser';
import { useEffect, useCallback } from 'react';

const calculateMatchPercentage = (userNiche: string[] | undefined, campaignNiche: string[]): number => {
  // Early return if either niche is invalid
  if (!Array.isArray(userNiche) || !Array.isArray(campaignNiche)) {
    return 0;
  }

  if (userNiche.length === 0 || campaignNiche.length === 0) {
    return 0;
  }

  // Clean and normalize the niches
  const cleanAndNormalize = (niches: string[]) => {
    // First, join all elements and split by commas to handle cases where commas are inside array elements
    const allNiches = niches.join(',').split(',');

    return allNiches
      .map(niche => niche.trim().toLowerCase())
      .filter(niche => niche !== '');
  };

  const userNicheLower = cleanAndNormalize(userNiche);
  const campaignNicheLower = cleanAndNormalize(campaignNiche);

  if (userNicheLower.length === 0 || campaignNicheLower.length === 0) {
    return 0;
  }

  // Count matching niches
  const matchingNiches = userNicheLower.filter(niche =>
    campaignNicheLower.includes(niche)
  ).length;

  // Calculate percentage based on the smaller of the two arrays
  // This ensures a fair percentage when comparing different size arrays
  const percentage = (matchingNiches / Math.min(userNicheLower.length, campaignNicheLower.length)) * 100;

  return Math.round(percentage);
};

export const useInfluencerMatcher = () => {
  const { userData } = useUserStore();
  const { fetchUserData, isLoading: userLoading } = useUser();

  useEffect(() => {
    if (!userData) {
      fetchUserData();
    }
  }, [userData, fetchUserData]);

  const calculateProfileMatch = useCallback((campaignNiche: string[]) => {
    return calculateMatchPercentage(userData?.influencer?.niche, campaignNiche);
  }, [userData?.influencer?.niche]);

  return {
    calculateProfileMatch,
    userNiche: userData?.influencer?.niche,
    isLoading: userLoading,
    userData
  };
}; 