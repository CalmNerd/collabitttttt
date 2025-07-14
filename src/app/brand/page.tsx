"use client";
import React from 'react'
import Grid from '@/components/shared/Campaigns/Grid';
import Hero from '@/components/shared/Hero';
import Campaigns from '@/components/shared/Campaigns/Campaigns';
import Unlocked from '@/components/shared/Unlocked-influencer/Unlocked';
import Carousel from '@/components/shared/business-matching-influencer/Carousel';
import Footer from '@/components/shared/Footer';

const Page = () => {
  return (
    <>
      <main className="flex flex-col justify-center max-w-[90rem] mx-auto w-full items-center gap-5 py-14 px-4 sm:px-6">
        <Hero />
        <Grid />
        <Campaigns />
        <Carousel />
        <Unlocked />
      </main>
      <Footer />
    </>
  );
};

export default Page;