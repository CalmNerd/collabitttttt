import React, { FC, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Influencer } from "@/types/influencer";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { Check, Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFollowerCount } from "@/lib/utils";
import Piechart from "../charts/Piechart";

// Card Skeleton Component
const CardSkeleton: FC = () => {
  return (
    <div className="relative flex group flex-col gap-4 bg-white p-5 border-2 border-black max-w-xl w-full h-[380px]">
      <div className="absolute -z-10 top-1.5 right-1.5 w-full h-full bg-slate-600"></div>

      {/* Header section */}
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center text-sm gap-1">
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-5 w-5 rounded" />
      </div>

      <div className="h-px bg-black/20 w-full" />

      {/* Profile Section */}
      <div className="relative">
        <div className="flex items-center gap-4">
          <Skeleton className="w-16 h-16 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-5 w-24 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>

      {/* Niche tags */}
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-14" />
      </div>

      {/* Stats section */}
      <div className="flex justify-start items-start gap-8">
        <div className="flex flex-col justify-start items-start">
          <Skeleton className="h-4 w-16 mb-1" />
          <Skeleton className="h-8 w-12" />
        </div>
        <div className="flex flex-col justify-start items-start">
          <Skeleton className="h-4 w-16 mb-1" />
          <Skeleton className="h-8 w-12" />
        </div>
      </div>

      {/* Button section */}
      <div className="flex justify-between items-center w-full gap-3 pt-5">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 flex-1" />
      </div>
    </div>
  );
};

interface Props {
  influencer: Influencer & { matchScore?: number };
  onWishlistRemove?: () => void; // Callback for wishlist page to remove item from list
  onCartSuccess?: () => void; // Callback when item is successfully added to cart
}

const Cards: FC<Props> = ({ influencer, onWishlistRemove, onCartSuccess }) => {
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];
  const isWishlistPage = pathname.includes('/wishlist');
  const isUser = currentRole === 'user';

  const [isInCart, setIsInCart] = useState(influencer.isAddedToCart);
  const [isInWishlist, setIsInWishlist] = useState(isWishlistPage || influencer.isAddedToWishlist);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const { addToCart, removeFromCart } = useCart();
  const { addToWishlist, removeFromWishlist } = useWishlist();

  const handleAddToCart = async () => {
    if (cartLoading) return;

    try {
      setCartLoading(true);
      if (isInCart) {
        console.log('Attempting to remove from cart:', influencer.influencerId);
        await removeFromCart(influencer.influencerId);
        console.log('Successfully removed from cart:', influencer.influencerId);
        setIsInCart(false);
      } else {
        console.log('Attempting to add to cart:', influencer.influencerId);
        // Attempt to add to cart
        await addToCart(influencer.influencerId);
        console.log('Successfully added to cart:', influencer.influencerId);

        // Only update state and trigger animation if the API call was successful
        setIsInCart(true);

        // Call the success callback only after confirmed successful addition
        if (onCartSuccess) {
          console.log('Triggering success callback for:', influencer.influencerId);
          onCartSuccess();
        }
      }
    } catch (error) {
      // If there's an error, don't trigger the animation
      console.error('Cart operation failed for influencer:', influencer.influencerId, error);

      // Reset state on error
      setIsInCart(influencer.isAddedToCart);

      // Don't call onCartSuccess - no animation will trigger
      console.log('Cart operation failed - NO animation will be triggered');
    } finally {
      setCartLoading(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (wishlistLoading) return;

    try {
      setWishlistLoading(true);
      if (isInWishlist) {
        await removeFromWishlist(influencer);
        setIsInWishlist(false);
        if (isWishlistPage && onWishlistRemove) {
          onWishlistRemove(); // Remove card from list in wishlist page
        }
      } else if (!isWishlistPage) { // Only allow adding in non-wishlist pages
        await addToWishlist(influencer);
        setIsInWishlist(true);
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div
      key={influencer.influencerId}
      className={`relative flex group flex-col gap-4 bg-white p-5 border-2 border-black ${pathname === `/${currentRole}` ? 'rounded-sm' : 'rounded-none'} max-w-xl w-full h-[380px] transition-all duration-300`}
    >
      <div className={`absolute -z-10 top-1.5 right-1.5 w-full h-full bg-slate-600 ${pathname === `/${currentRole}` ? 'rounded-sm' : 'rounded-none'}`}></div>
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center text-sm gap-1 text-black ">
          <p className="text-[#F37321] font-bold">{influencer.matchScore || 0}%</p>
          <p className="text-sm font-bold text-gray-600">match for your business</p>
        </div>

        <motion.button
          onClick={handleWishlistToggle}
          whileTap={{ scale: 0.8 }}
          animate={{
            scale: isInWishlist ? [1, 1.2, 1] : 1,
            transition: { duration: 0.3 }
          }}
          className="cursor-pointer"
          disabled={wishlistLoading || isUser}
        >
          {wishlistLoading ? (
            <svg className="animate-spin h-5 w-5 text-[#F37321]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            // <svg
            //   width="20"
            //   height="18"
            //   viewBox="0 0 20 18"
            //   fill={isInWishlist ? "#F37321" : "none"}
            //   xmlns="http://www.w3.org/2000/svg"
            //   className="transition-all duration-300"
            // >
            //   <path
            //     d="M17 11C18.49 9.54 20 7.79 20 5.5C20 4.04131 19.4205 2.64236 18.3891 1.61091C17.3576 0.579463 15.9587 0 14.5 0C12.74 0 11.5 0.5 10 2C8.5 0.5 7.26 0 5.5 0C4.04131 0 2.64236 0.579463 1.61091 1.61091C0.579463 2.64236 0 4.04131 0 5.5C0 7.8 1.5 9.55 3 11L10 18L17 11Z"
            //     fill={isInWishlist ? "#F37321" : "none"}
            //     stroke={isInWishlist ? "none" : "#F37321"}
            //   />
            // </svg>
            <Heart
              className={`w-5 h-5 text-[#F37321] ${isInWishlist ? "fill-[#F37321]" : "fill-none"}`}
            />
          )}
        </motion.button>
      </div>

      <div className="h-px bg-black/20 w-full" />

      {/* Profile Section */}
      <div className="relative">
        {!influencer.isPurchased ? (
          <div className="relative flex items-center gap-4 cursor-pointer">
            <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="absolute inset-0 backdrop-blur-xs flex justify-center items-center">
              {/* <Lock className="w-8 h-8" /> */}
              <svg width="32" height="33" viewBox="0 0 48 49" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 44.5312V16.8313H14.5V12.0312C14.5 9.40292 15.4268 7.1625 17.2803 5.31C19.1338 3.4575 21.3755 2.53125 24.0053 2.53125C26.6351 2.53125 28.875 3.4575 30.725 5.31C32.575 7.1625 33.5 9.40292 33.5 12.0312V16.8313H40V44.5312H8ZM24.0084 34.5312C25.0695 34.5312 25.975 34.1641 26.725 33.4297C27.475 32.6953 27.85 31.8125 27.85 30.7812C27.85 29.7812 27.4722 28.8729 26.7166 28.0562C25.961 27.2396 25.0527 26.8313 23.9916 26.8313C22.9305 26.8313 22.025 27.2396 21.275 28.0562C20.525 28.8729 20.15 29.7896 20.15 30.8062C20.15 31.8229 20.5278 32.6979 21.2834 33.4312C22.039 34.1646 22.9473 34.5312 24.0084 34.5312ZM17.5 16.8313H30.5V12.0312C30.5 10.2257 29.8686 8.69097 28.6059 7.4271C27.3431 6.1632 25.8098 5.53125 24.0059 5.53125C22.202 5.53125 20.6667 6.1632 19.4 7.4271C18.1333 8.69097 17.5 10.2257 17.5 12.0312V16.8313Z" fill="#506569" />
              </svg>

            </Link>
            <Image src={"/Profile/Profileshow.png"} alt={'Influencer'} className="w-16 h-16 rounded-full object-cover" width={64} height={64} />

            <div>
              <h3 className="font-semibold text-lg">Anonymous</h3>
              <p className="text-sm text-gray-600 line-clamp-2">Lorem ipsum dolor adipisicing elit. Quisquam, quos.</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            {influencer.profilePicture ? (
              <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="cursor-pointer w-fit h-fit shrink-0">
                <Image src={influencer.profilePicture} alt={influencer.fullName || 'Influencer'} className="w-16 h-16 rounded-full object-cover" width={64} height={64} />
              </Link>
            ) : (
              <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="cursor-pointer w-fit h-fit shrink-0">
                <Image src={"/Profile/Profileshow.png"} alt={influencer.fullName || 'Influencer'} className="w-16 h-16 rounded-full object-cover" width={64} height={64} />
              </Link>
            )}
            <div>
              <h3 className="font-semibold text-lg">{influencer.isPurchased ? (influencer.fullName || 'Anonymous') : '********'}</h3>
              {influencer.bio && influencer.isPurchased && <p className="text-sm text-gray-600 line-clamp-2">{influencer.bio}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 ">
        {(() => {
          const categories = influencer.niche?.toString().split(',') || [];
          const firstThree = categories.slice(0, 1);
          const rest = categories.slice(1);
          return (
            <>
              {firstThree.map((category: string, index: number) => (
                <button key={index} className="px-2 py-1 text-xs border-black whitespace-nowrap text-black border">
                  {category}
                </button>
              ))}
              {rest.length > 0 && (
                <div className="relative">
                  <button className="px-2 py-1 text-xs border-black whitespace-nowrap text-black border peer">
                    +{rest.length} more
                  </button>
                  <div className="absolute left-0 z-10 mt-1 hidden peer-hover:block hover:block bg-white border border-black shadow-lg min-w-max">
                    {rest.map((category: string, idx: number) => (
                      <div key={idx} className="px-3 py-1 text-xs text-black whitespace-nowrap">
                        {category}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </div>

      <div className="group-hover:hidden group-hover:transition-all group-hover:ease-linear flex justify-start items-start gap-8 mt-6">
        <div className="flex flex-col justify-start items-start">
          <p className="text-gray-500 text-sm ">
            Followers
          </p>
          <p className="text-black font-bold  text-base lg:text-2xl">
            {formatFollowerCount(influencer.followerCount)}
          </p>
        </div>
        <div className="flex flex-col justify-start items-start">
          <p className="text-gray-500 text-sm ">
            Eng. rate
          </p>
          <p className="text-black font-bold text-base lg:text-2xl ">
            {influencer.metaData?.engagementMetrics?.averageEngagementRate || influencer.youtubeData?.engagementRate || "0"}%
          </p>
        </div>
      </div>

      <div className="group-hover:flex hidden justify-center items-center gap-x-5">
        {/* <div className="flex gap-2 flex-col justify-center items-center">
          <p className="text-sm">Followers</p>
          <Image src="/Cards/stats.svg" className="w-12" alt="stats" width={48} height={48} />
        </div>
        <div className="flex gap-2 flex-col justify-center items-center">
          <p className="text-sm">Followers</p>
          <Image src="/Cards/stats.svg" className="w-12" alt="stats" width={48} height={48} />
        </div>
        <div className="flex gap-2 flex-col justify-center items-center">
          <p className="text-sm">Followers</p>
          <Image src="/Cards/stats.svg" className="w-12" alt="stats" width={48} height={48} />
        </div> */}
        <Piechart />
      </div>

      <div className="flex justify-between items-center w-full gap-3 pt-5">
        {influencer.isPurchased ? (
          <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="w-full">
            <button className="w-full py-2 text-[#F37321] border border-[#F37321] text-sm cursor-pointer">
              View Profile
            </button>
          </Link>
        ) : (
          <>
            <motion.button
              onClick={handleAddToCart}
              disabled={cartLoading || isInCart || isUser}
              className={`w-full cursor-pointer py-2 text-white text-sm  ${isInCart ? 'bg-green-500' : 'bg-[#F37321]'}`}
              whileTap={{ scale: 0.95 }}
              initial={false}
              animate={{
                backgroundColor: isInCart ? '#22c55e' : '#F37321'
              }}
            >
              {cartLoading ? (
                <motion.div
                  className="flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </motion.div>
              ) : isInCart ? (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-center gap-2"
                >
                  Added
                  <Check className="w-4 h-4" />
                </motion.span>
              ) : (
                'Add to cart'
              )}
            </motion.button>
            <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="w-full">
              <button className="w-full cursor-pointer py-2 text-[#F37321] border border-[#F37321] text-sm ">
                View Profile
              </button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Cards;
export { CardSkeleton };