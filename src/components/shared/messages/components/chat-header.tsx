import React from "react";
import Image from "next/image";
import { ChatRoom } from "@/lib/types/chat";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface ChatHeaderProps {
  userData: ChatRoom | undefined;
  showSidebar?: boolean;
  toggleSidebar?: () => void;
  currentUserId: number | null;
}

const ChatHeader = ({ userData, showSidebar, toggleSidebar, currentUserId }: ChatHeaderProps) => {
  const currentRole = usePathname().split('/')[1];
  if (!userData || !currentUserId) return null;

  // Get the other user (not the current user)
  const otherUser = userData.sender.id === currentUserId ? userData.receiver : userData.sender;

  // Get the display name - prefer fullName over username
  const displayName = otherUser.influencer
    ? otherUser.influencer.fullName || otherUser.username
    : otherUser.brand?.fullName || otherUser.username || 'Unknown User';

  // Get profile picture based on user type with fallback
  const defaultAvatar = "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg";
  const imageSource = otherUser.influencer
    ? (otherUser.influencer.profilePicture || defaultAvatar)
    : (otherUser.brand?.profilePicture || defaultAvatar);

  return (
    <div className="w-full flex font-big-shoulder">
      <div className="flex mx-2 gap-3 md:gap-5 p-3 md:p-6 w-full border-b border-gray-300">
        {/* Mobile Back Button */}
        {toggleSidebar && !showSidebar && (
          <button
            onClick={toggleSidebar}
            className="md:hidden flex items-center justify-center w-8 h-8 text-gray-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {imageSource && (
          <Link href={`/${currentRole}/view/${otherUser.influencer?.influencerId || otherUser.brand?.brandId}`}>
            <Image
              src={imageSource}
              alt={`${displayName}'s profile`}
              className="h-12 w-12 md:h-16 md:w-16 rounded-full object-cover"
              width={64}
              height={64}
            />
          </Link>
        )}
        <div className="flex flex-col gap-1 justify-center">
          <p className="text-xl md:text-3xl font-semibold text-gray-800 truncate">
            {displayName}
          </p>
          {otherUser.influencer && (
            <>
              <p className="hidden md:block font-light text-sm text-gray-600 truncate max-w-[300px]">
                {/* {otherUser.influencer.bio} */} @ {otherUser.username}
              </p>
              {/* <p className="hidden md:block text-xs text-gray-500">
                {otherUser.influencer.followerCount?.toLocaleString()} followers
              </p> */}
            </>
          )}
          {otherUser.brand && (
            <>
              <p className="hidden md:block font-light text-sm text-gray-600 truncate max-w-[300px]">
                {/* {otherUser.brand.bio} */} @ {otherUser.username}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
