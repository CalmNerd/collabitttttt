import React from 'react';
import Image from 'next/image';
import { useAuthStore } from '@/stores/authStore';
import { usePathname } from 'next/navigation';
import { useUserStore } from '@/stores/userStore';

const Hero = () => {
  const { user } = useAuthStore()
  const {userData} = useUserStore()
  const currentRole = usePathname().split('/')[1];

  const isNewUser = () => {
    if (!user?.createdAt) return false;
    const createdAt = new Date(user.createdAt);
    const now = new Date();
    const diffInHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    return diffInHours <= 6;
  };

  return (
    <div className={`flex w-full ${currentRole !== "brand" ? "justify-start" : "justify-center"} items-center px-4 sm:px-6 lg:px-8 gap-4`}>
      {!user ? (
        <div className="animate-pulse flex items-center gap-4">
          <div className="rounded-full bg-gray-200 h-16 w-16"></div>
          <div className="h-10 bg-gray-200 rounded w-64"></div>
        </div>
      ) : (
        <>
          {(userData?.influencer?.profilePicture || (userData?.brand?.status === 'approved' && userData?.brand?.brandLogo)) && (
            <Image
              src={userData?.influencer?.profilePicture || userData?.brand?.brandLogo || ''}
              alt="Profile"
              className="rounded-full w-16 h-16 shrink-0 object-cover border border-gray-800"
              width={64}
              height={64}
            />
          )}
          <p className='uppercase sm:text-2xl text-3xl font-big-shoulder lg:text-7xl font-bold text-[#2B3D41]'>
            {isNewUser() ? 'Welcome' : 'Welcome Back'}, {user.username?.length > 15 ? `${user.username.slice(0, 15)}...` : user.username}
          </p>
        </>
      )}
    </div>
  );
};

export default Hero;