import React, { FC, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Influencer } from "@/types/influencer";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { Check, Heart, Lock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFollowerCount } from "@/lib/utils";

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
      className="relative flex group flex-col gap-4 bg-white p-5 border-2 border-black max-w-xl w-full h-[380px]"
    >
      <div className="absolute -z-10 top-1.5 right-1.5 w-full h-full bg-slate-600"></div>
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center text-sm font-big-shoulder gap-1 text-black ">
          <p className="text-[#F37321] font-semibold">{influencer.matchScore || 0}%</p>
          <p>match for your business</p>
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
      <div className="relative font-big-shoulder">
        {!influencer.isPurchased ? (
          <div className="relative flex items-center gap-4 cursor-pointer">
            <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="absolute inset-0 backdrop-blur-xs flex justify-center items-center">
              <Lock className="w-8 h-8" />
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
              <Image src={influencer.profilePicture} alt={influencer.fullName || 'Influencer'} className="w-16 h-16 rounded-full object-cover" width={64} height={64} />
            ) : (
              <Image src={"/Profile/Profileshow.png"} alt={influencer.fullName || 'Influencer'} className="w-16 h-16 rounded-full object-cover" width={64} height={64} />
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

      <div className="group-hover:hidden group-hover:transition-all group-hover:ease-linear flex justify-start items-start font-big-shoulder gap-8">
        <div className="flex flex-col justify-start items-start">
          <p className="text-gray-500 font-normal text-sm lg:text-lg ">
            Followers
          </p>
          <p className="text-black font-semibold  text-base lg:text-4xl">
            {formatFollowerCount(influencer.followerCount)}
          </p>
        </div>
        <div className="flex flex-col justify-start items-start">
          <p className="text-gray-500 font-normal text-sm lg:text-lg ">
            Eng. rate
          </p>
          <p className="text-black font-semibold text-base lg:text-4xl ">
            5.2%
          </p>
        </div>
      </div>

      <div className="group-hover:flex hidden justify-center items-center gap-x-5">
        <div className="flex gap-2 flex-col justify-center items-center">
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
        </div>
      </div>

      <div className="flex justify-between items-center w-full gap-3 pt-5">
        {influencer.isPurchased ? (
          <Link href={`/${currentRole}/view/${influencer.influencerId}`} className="w-full">
            <button className="w-full py-2 text-[#F37321] border border-[#F37321] text-sm ">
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