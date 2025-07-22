"use client";
import React, { useState, useEffect } from "react";
import { useInfluencerStore } from "@/stores/influencer";
import { useInfluencerMatcher } from "@/hooks/useInfluencerMatcher";
import { Influencer } from "@/types/influencer";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EmblaOptionsType } from "embla-carousel";
import EmblaCarousel from "./components/EmblaCarousel";

const MAX_CARDS = 20;

const Carousel = () => {
  const { influencers, loading, fetchInfluencers } = useInfluencerStore();
  const { userNiche, calculateProfileMatch, isLoading: userLoading } = useInfluencerMatcher();
  const currentRole = usePathname().split('/')[1];
  
  // State for tracking displayed influencers and animation
  const [displayedInfluencers, setDisplayedInfluencers] = useState<(Influencer & { matchScore?: number })[]>([]);
  const [removingInfluencerId, setRemovingInfluencerId] = useState<number | null>(null);
  
  const OPTIONS: EmblaOptionsType = { align: 'start', loop: false }

  useEffect(() => {
    const loadInfluencers = async () => {
      // If user has niches, use them as filters
      if (userNiche && userNiche.length > 0) {
        await fetchInfluencers({ niche: userNiche.join(','), isAddedToCart: false, page: 1, limit: MAX_CARDS }); // Convert array to comma-separated string
      } else {
        // If no niches, fetch without filters
        await fetchInfluencers({ isAddedToCart: false, page: 1, limit: MAX_CARDS });
      }
    };

    loadInfluencers();
  }, [fetchInfluencers, userNiche]);

  // Update displayed influencers when influencers data changes
  useEffect(() => {
    if (influencers.length > 0) {
      const influencersWithMatch = influencers.slice(0, MAX_CARDS).map((influencer) => {
        const matchPercentage = calculateProfileMatch(influencer.niche);
        return {
          ...influencer,
          matchScore: matchPercentage
        };
      });
      setDisplayedInfluencers(influencersWithMatch);
    }
  }, [influencers, calculateProfileMatch]);

  // Handle cart addition from child components
  const handleInfluencerAddedToCart = (influencerId: number) => {
    // This function will be called ONLY when the Cards component successfully adds an item to cart
    // Additional validation: Check if the influencer is still in our displayed list
    const influencerExists = displayedInfluencers.find(inf => inf.influencerId === influencerId);
    
    if (!influencerExists) {
      console.warn('Attempted to animate removal for non-existent influencer:', influencerId);
      return;
    }
    
    // Prevent duplicate animations
    if (removingInfluencerId === influencerId) {
      console.warn('Animation already in progress for influencer:', influencerId);
      return;
    }
    
    console.log('Starting removal animation for successfully added influencer:', influencerId);
    setRemovingInfluencerId(influencerId);
    
    // Remove the influencer from displayed list after both animation phases complete
    // Phase 1 (fade out): 300ms + Phase 2 (collapse): 200ms = 500ms total
    setTimeout(() => {
      setDisplayedInfluencers(prev => {
        const newList = prev.filter(inf => inf.influencerId !== influencerId);
        console.log('Influencer removed from display list. Remaining count:', newList.length);
        return newList;
      });
      setRemovingInfluencerId(null);
    }, 500);
  };

  return (
    <section className="bg-[#F0F0F5] py-4 sm:py-5 w-full max-w-[90rem] mx-auto my-4">
      <div className="relative overflow-hidden p-3 sm:p-4 w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 sm:pb-7">
            <h2 className="uppercase font-bold font-big-shoulder text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
              Influencers That Match Your Business Niche
            </h2>
            {displayedInfluencers.length > 0 && (
              <Link href={`/${currentRole}/marketplace`}>
                <button className='cursor-pointer text-orange-500 px-4 sm:px-6 py-2 transition-colors sm:text-lg border border-transparent hover:border-orange-500'>
                  View All
                </button>
              </Link>
            )}
          </div>
          
          <EmblaCarousel 
            influencers={displayedInfluencers} 
            options={OPTIONS} 
            loading={loading || userLoading}
            removingInfluencerId={removingInfluencerId}
            onInfluencerAddedToCart={handleInfluencerAddedToCart}
          />
        </div>
      </div>
    </section>
  );
};

export default Carousel;