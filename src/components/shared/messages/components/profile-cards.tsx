import React from "react";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";

interface ProfileCardsProps {
  id: number;
  name: string;
  time: string;
  messages: number;
  image: string;
  selectedId: number | undefined;
  setSelectedId: (id: number) => void;
  category: string;
  lastMessage?: string;
  unreadCount?: number;
}

const getCategoryColor = (category: string): string => {
  switch (category?.toLowerCase()) {
    case "mega":
      return "#D9A514";
    case "macro":
      return "#BF4D18";
    case "micro":
      return "#AC71F0";
    case "nano":
      return "#279C9C";
    default:
      return "#000000"; // Default black if category doesn't match
  }
};

const ProfileCards = ({
  id,
  name,
  time,
  image,
  selectedId,
  category,
  setSelectedId,
  // lastMessage,
  unreadCount = 0,
}: ProfileCardsProps) => {
  const handleClick = () => {
    // Always call setSelectedId even if already selected
    setSelectedId(id);
  };

  const bgColor = getCategoryColor(category);

  return (
    <div className="w-full">
      <div
        className={`border-b rounded-l-lg border-gray-200  ${id === selectedId ? "bg-[#F0F0F5]" : "bg-white"
          } cursor-pointer hover:bg-[#F0F0F5] transition-colors duration-150 w-full`}
        onClick={handleClick}
      >
        <div className="flex">
          <div className="rounded-l-lg p-0.5 relative w-10" style={{ backgroundColor: bgColor }}>
            <p className="text-white text-center -rotate-90 text-xs font-semibold absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 capitalize w-full">{category}</p>
          </div>
          <div className="flex items-center gap-4 p-4 sm:p-6 lg:p-4 w-full">
            <a onClick={(e) => { e.preventDefault(); handleClick(); }} className="block shrink-0 relative">
              <Image
                alt={`${name}'s profile`}
                src={image || "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg"}
                className="size-16 rounded-full object-cover"
                width={64}
                height={64}
              />
              <BadgeCheck className="absolute bottom-0 right-0 w-6 h-6 fill-cyan-500 text-white rounded-full" />
            </a>

            <div className="flex justify-between items-center w-full">
              <div className="flex flex-col flex-grow">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium sm:text-lg">
                    <p
                      className="hover:underline text-lg font-medium text-gray-900 cursor-pointer"
                      title={name.length > 15 ? name : undefined}
                    >
                      {name.length > 15 ? name.slice(0, 15) + "…" : name}
                    </p>
                  </h3>
                  <p className="text-sm text-gray-500">{time}</p>
                </div>
                {/* {lastMessage && (
                  <p className="text-sm text-gray-600 truncate max-w-[200px]">
                    {lastMessage}
                  </p>
                )} */}
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-600 truncate max-w-[200px]">
                    {unreadCount} New Messages
                  </p>
                )}
              </div>
              {/* {unreadCount > 0 && (
                <div className="ml-2">
                  <span className="bg-[#F37321] text-white text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                </div>
              )} */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCards;
