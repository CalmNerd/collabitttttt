"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import useMeasure from "react-use-measure";
import Image from "next/image";
import { useInfluencerStore } from "@/stores/influencer";
import { useInfluencerMatcher } from "@/hooks/useInfluencerMatcher";
import Cards, { CardSkeleton } from "@/components/shared/Marketplace/Cards";
import { Influencer } from "@/types/influencer";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CARD_WIDTH = {
  sm: 280,
  md: 320,
  lg: 350
};
const MARGIN = {
  sm: 16,
  md: 18,
  lg: 20
};
const CARD_SIZE = CARD_WIDTH.lg + MARGIN.lg;
const BREAKPOINTS = {
  sm: 640,
  lg: 1024,
};
const MAX_CARDS = 8;

const Carousel = () => {
  const [ref, { width }] = useMeasure();
  const [offset, setOffset] = useState(0);
  const { influencers, loading, fetchInfluencers } = useInfluencerStore();
  const { userNiche, calculateProfileMatch, isLoading: userLoading } = useInfluencerMatcher();
  const currentRole = usePathname().split('/')[1];
  const CARD_BUFFER = width > BREAKPOINTS.lg ? 3 : width > BREAKPOINTS.sm ? 2 : 1;
  const CAN_SHIFT_LEFT = offset < 0;
  const CAN_SHIFT_RIGHT = Math.abs(offset) < CARD_SIZE * (Math.min(influencers.length, MAX_CARDS) - CARD_BUFFER);

  useEffect(() => {
    const loadInfluencers = async () => {
      // If user has niches, use them as filters
      if (userNiche && userNiche.length > 0) {
        await fetchInfluencers({ niche: userNiche.join(','), isAddedToCart: false }); // Convert array to comma-separated string
      } else {
        // If no niches, fetch without filters
        await fetchInfluencers({ isAddedToCart: false });
      }
    };

    loadInfluencers();
  }, [fetchInfluencers, userNiche]);

  const shiftLeft = () => {
    if (!CAN_SHIFT_LEFT) return;
    setOffset((pv) => (pv += CARD_SIZE));
  };

  const shiftRight = () => {
    if (!CAN_SHIFT_RIGHT) return;
    setOffset((pv) => (pv -= CARD_SIZE));
  };

  // Take only the first MAX_CARDS influencers
  const displayedInfluencers = influencers.slice(0, MAX_CARDS);

  return (
    <section className="bg-[#F0F0F5] py-4 sm:py-5 w-full my-4" ref={ref}>
      <div className="relative overflow-hidden p-3 sm:p-4 w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 sm:pb-7 ">
            <h2 className="uppercase font-bold font-big-shoulder text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
              Influencers That Match Your Business Niche
            </h2>
            {displayedInfluencers.length > 0 && (
              <Link href={`/${currentRole}/marketplace `}>
                <button className='cursor-pointer bg-[#F37321] text-white px-4 sm:px-6 py-2 rounded-md hover:bg-[#d65d0f] transition-colors text-sm sm:text-base'>
                  View All
                </button>
              </Link>
            )}
          </div>
          <motion.div
            animate={{
              x: offset,
            }}
            transition={{
              ease: "easeInOut",
            }}
            className="flex"
          >
            {(loading || userLoading) ? (
              // Show skeleton loader while loading
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="relative shrink-0"
                  style={{
                    width: width > BREAKPOINTS.lg ? CARD_WIDTH.lg : width > BREAKPOINTS.sm ? CARD_WIDTH.md : CARD_WIDTH.sm,
                    marginRight: width > BREAKPOINTS.lg ? MARGIN.lg : width > BREAKPOINTS.sm ? MARGIN.md : MARGIN.sm,
                  }}
                >
                  <CardSkeleton />
                </div>
              ))
            ) : (
              displayedInfluencers.map((influencer) => {
                const matchPercentage = calculateProfileMatch(influencer.niche);
                // Create a new object with all influencer properties
                const influencerWithMatch: Influencer & { matchScore?: number } = {
                  ...influencer,
                  matchScore: matchPercentage
                };

                return (
                  <div
                    key={influencer.influencerId}
                    className="relative shrink-0 cursor-pointer transition-transform hover:-translate-y-1"
                    style={{
                      width: width > BREAKPOINTS.lg ? CARD_WIDTH.lg : width > BREAKPOINTS.sm ? CARD_WIDTH.md : CARD_WIDTH.sm,
                      marginRight: width > BREAKPOINTS.lg ? MARGIN.lg : width > BREAKPOINTS.sm ? MARGIN.md : MARGIN.sm,
                    }}
                  >
                    <Cards influencer={influencerWithMatch} />
                  </div>
                );
              })
            )}
          </motion.div>
          <div className="flex items-center justify-center pt-6 sm:pt-10 gap-3 sm:gap-5">
            <button
              className={`rounded-full border-[1px] border-[#2B3D41] bg-white p-2 sm:p-3 text-xl sm:text-2xl transition-opacity ${CAN_SHIFT_LEFT ? "" : "opacity-30"
                }`}
              disabled={!CAN_SHIFT_LEFT || loading}
              onClick={shiftLeft}
            >
              <Image src="/Business/rightarrow.svg" className="rotate-180 w-4 h-4 sm:w-6 sm:h-6" alt="left arrow" width={24} height={24} />
            </button>
            <button
              className={`rounded-full border-[1px] border-[#2B3D41] bg-white p-2 sm:p-3 text-xl sm:text-2xl transition-opacity ${CAN_SHIFT_RIGHT ? "" : "opacity-30"
                }`}
              disabled={!CAN_SHIFT_RIGHT || loading}
              onClick={shiftRight}
            >
              <Image src="/Business/rightarrow.svg" className="w-4 h-4 sm:w-6 sm:h-6" alt="right arrow" width={24} height={24} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Carousel;