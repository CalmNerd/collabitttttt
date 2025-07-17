import Link from 'next/link';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { unlockedApi } from '@/lib/api/unlocked';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { Influencer } from '@/types/influencer';

export const InfluencerCard = ({ influencer, isLoading }: { influencer: Influencer; isLoading: boolean }) => {
  console.log(influencer);
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];
  if (isLoading) {
    return (
      <div className='relative flex flex-col gap-3 sm:gap-4 justify-center p-3 sm:p-4 items-center border border-black bg-white rounded-sm animate-pulse'>
        <div className='flex justify-between items-center w-full'>
          <div className='flex flex-col justify-start items-start'>
            <div className="h-4 sm:h-5 bg-gray-200 rounded w-20 sm:w-24 mb-2"></div>
            <div className="h-3 sm:h-4 bg-gray-200 rounded w-16 sm:w-20"></div>
          </div>
          <div>
            <div className="h-6 sm:h-8 bg-gray-200 rounded w-12 sm:w-16"></div>
          </div>
        </div>

        <div className="h-24 sm:h-32 w-24 sm:w-32 bg-gray-200 rounded-full"></div>

        <div className='flex flex-wrap justify-center items-center gap-2'>
          <div className="h-5 sm:h-6 bg-gray-200 rounded w-12 sm:w-16"></div>
          <div className="h-5 sm:h-6 bg-gray-200 rounded w-12 sm:w-16"></div>
          <div className="h-5 sm:h-6 bg-gray-200 rounded w-12 sm:w-16"></div>
        </div>

        <div className='flex justify-start w-full items-start gap-4 sm:gap-8'>
          <div className='flex flex-col'>
            <div className="h-3 sm:h-4 bg-gray-200 rounded w-12 sm:w-16 mb-2"></div>
            <div className="h-4 sm:h-6 bg-gray-200 rounded w-8 sm:w-12"></div>
          </div>
          <div className='flex flex-col'>
            <div className="h-3 sm:h-4 bg-gray-200 rounded w-12 sm:w-16 mb-2"></div>
            <div className="h-4 sm:h-6 bg-gray-200 rounded w-8 sm:w-12"></div>
          </div>
        </div>
      </div>
    );
  }

  const tags = Array.isArray(influencer.niche) ? influencer.niche : [];

  return (
    <div className='relative flex flex-col gap-3 sm:gap-4 justify-center p-3 sm:p-4 items-center border border-black bg-white rounded-sm'>
      <div className='absolute -bottom-3 -left-2 -z-10 w-full h-full bg-[#506569] rounded-sm'></div>
      <div className='flex justify-between items-center w-full'>
        <div className='flex flex-col justify-start items-start '>
          <p
            className='font-medium text-base sm:text-lg'
            title={influencer.fullName && influencer.fullName.length > 15 ? influencer.fullName : undefined}
          >
            {influencer.fullName && influencer.fullName.length > 15 ? `${influencer.fullName.slice(0, 15)}...` : influencer.fullName || 'Unknown'}
          </p>
          <p
            className='text-sm sm:text-base text-gray-600'
            title={influencer?.user?.username && influencer.user.username.length > 15 ? `@${influencer.user.username}` : undefined}
          >
            @{influencer?.user?.username && influencer.user.username.length > 15 ? `${influencer.user.username.slice(0, 15)}...` : influencer?.user?.username || ''}
          </p>
        </div>
        <div>
          <Link href={`/${currentRole}/messages`} target="_self" rel="noopener noreferrer">
            <button className="flex items-center gap-1 cursor-pointer text-[#F37321] font-semibold border border-[#F37321] px-2 py-1 sm:py-1.5 hover:bg-[#F37321] transition-all duration-300 hover:text-white text-sm sm:text-base">
              <MessageCircle className='w-4 h-4' />
              Chat
            </button>
          </Link>
        </div>
      </div>

      <Link href={`/${currentRole}/view/${influencer.influencerId}`} target="_self" rel="noopener noreferrer">
        <Image
          src={influencer.profilePicture || '/Profile/Profileshow.png'}
          alt={influencer?.fullName || 'Influencer'}
          className='w-24 sm:w-32 h-24 sm:h-32 rounded-full object-cover'
          width={128}
          height={128}
        />
      </Link>
      <div className='flex flex-wrap justify-center items-center gap-2'>
        {tags.slice(0, 2).map((tag, index) => (
          <button key={index} className='border border-black px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-medium rounded hover:bg-gray-100'>
            {tag}
          </button>
        ))}
        {tags.length > 2 && (
          <div className="relative group">
            <button
              className='border border-black px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-medium rounded hover:bg-gray-100'
            >
              +{tags.length - 2} more
            </button>
            <div className="absolute z-10 invisible group-hover:visible bg-white border border-gray-200 rounded-md shadow-lg p-2 mt-1">
              {tags.slice(2).map((tag, index) => (
                <div key={index} className="px-2 py-1 text-xs sm:text-sm whitespace-nowrap">
                  {tag}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className='flex justify-start w-full items-start gap-4 sm:gap-8'>
        <div className='flex flex-col'>
          <p className=' text-sm sm:text-base text-gray-600'>Followers</p>
          <p className='font-semibold text-lg sm:text-xl'>
            {influencer.followerCount >= 1000
              ? `${(influencer.followerCount / 1000).toFixed(1).replace(/\.0$/, '')} K`
              : influencer.followerCount.toLocaleString()}
          </p>
        </div>
        <div className='flex flex-col'>
          <p className=' text-sm sm:text-base text-gray-600'>Base Fare</p>
          <p className='font-semibold text-lg sm:text-xl'>₹{influencer.baseFare}</p>
        </div>
      </div>
    </div>
  );
};

const Unlocked = () => {
  const { isLoading: authLoading } = useAuthStore();
  const [recentInfluencers, setRecentInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];

  useEffect(() => {
    const fetchRecentInfluencers = async () => {
      try {
        const response = await unlockedApi.getRecentInfluencers();
        if (response.success && Array.isArray(response.data)) {
          setRecentInfluencers(response.data);
        } else {
          setRecentInfluencers([]);
        }
      } catch (err) {
        setError(`Failed to fetch recent influencers: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setRecentInfluencers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentInfluencers();
  }, []);

  const isLoading = loading || authLoading;

  return (
    <div className='flex flex-col justify-start w-full max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8'>
      <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-8 mb-6 sm:mb-8'>
        <h1 className='text-3xl sm:text-4xl md:text-5xl font-bold font-big-shoulder uppercase text-[#3A3A47]'>
          Recently Unlocked Influencers
        </h1>
        {recentInfluencers.length > 0 && (
          <Link href={`/${currentRole}/unlocked-influencers`}>
            <button className='cursor-pointer bg-[#F37321] text-white px-4 sm:px-6 py-2 hover:bg-[#d65d0f] transition-colors text-sm sm:text-base'>
              View All
            </button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6'>
          {Array(4).fill(null).map((_, index) => (
            <InfluencerCard key={index} influencer={{} as Influencer} isLoading={true} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-6 sm:py-8  text-sm sm:text-base">{error}</div>
      ) : recentInfluencers.length === 0 ? (
        <div className="text-center text-gray-500 py-6 sm:py-8  text-sm sm:text-base">
          No recently unlocked influencers found.
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6'>
          {recentInfluencers.slice(0, 4).map((influencer, index) => (
            <InfluencerCard key={index} influencer={influencer} isLoading={false} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Unlocked;
