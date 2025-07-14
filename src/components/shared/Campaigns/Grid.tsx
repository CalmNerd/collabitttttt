import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { Eye } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCampaigns } from "@/hooks/useCampaigns";
import { UserVerificationModal } from "../user-onboarding/UserVerificationModal";
import { useUser } from "@/hooks/useUser";

interface GridItemProps {
  title: string;
  value: number;
  color: string;
  isLoading: boolean;
}

const GridItem: React.FC<GridItemProps> = ({ title, value, color, isLoading }) => (
  <div
    className={`flex flex-col min-h-[100px] cursor-pointer justify-start items-start px-4 sm:px-6 py-4 sm:py-5 border border-black rounded-lg gap-2 w-full`}
    style={{ backgroundColor: `${color}30` }}
  >
    <p className=" font-medium text-lg sm:text-xl">{title}</p>
    {isLoading ? (
      <div className="animate-pulse h-6 sm:h-8 w-16 sm:w-20 bg-gray-200 rounded"></div>
    ) : (
      <p className="text-3xl sm:text-4xl md:text-5xl font-bold font-big-shoulder">{value}</p>
    )}
  </div>
);

const Grid = () => {
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];
  const isBrand = pathname.startsWith('/brand');
  const isInfluencer = pathname.startsWith('/influencer');
  const isUser = pathname.startsWith('/user');
  const [showUserVerificationModal, setShowUserVerificationModal] = useState(false);
  const { userData } = useUser();
  const { counts: countsCampaigns, isLoading: isLoadingCampaigns, fetchCampaigns } = useCampaigns();

  useEffect(() => {
    if (isBrand) {
      fetchCampaigns({ isBrand: 'true' });
    }
  }, [isBrand, fetchCampaigns]);

  const handleChangeRole = () => {
    setShowUserVerificationModal(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <GridItem title="Total Campaigns" value={countsCampaigns?.total || 0} color="#279C9C" isLoading={isLoadingCampaigns} />
        <GridItem title={`${isInfluencer ? "Eligible" : "Ongoing"} Campaigns`} value={isInfluencer ? countsCampaigns?.eligible || 0 : countsCampaigns?.ongoing || 0} color="#FFECCE" isLoading={isLoadingCampaigns} />
        <GridItem
          title={
            isBrand
              ? "My Campaigns"
              : isInfluencer
                ? "Applied Campaigns"
                : "Upcoming Campaigns"
          }
          value={
            isBrand
              ? countsCampaigns?.myCampaigns || 0
              : isInfluencer
                ? countsCampaigns?.applied || 0
                : countsCampaigns?.upcoming || 0
          }
          color="#AC71F0"
          isLoading={isLoadingCampaigns}
        />
        {isBrand ? (
          <Link href={`/${currentRole}/launch-campaign`} className="flex min-h-[100px] cursor-pointer flex-row justify-start items-center px-4 sm:px-6 py-4 sm:py-5 rounded-lg gap-3 sm:gap-5 bg-[#F37321]">
            <Image
              src="/Business/plus.png"
              alt="Plus Icon"
              width={32}
              height={32}
              className="w-6 h-6 sm:w-8 sm:h-8"
            />
            <p className="text-lg sm:text-xl md:text-2xl uppercase text-white  font-light">
              Launch Campaign
            </p>
          </Link>
        ) : isUser ? (
          <>
            <button onClick={handleChangeRole} className="w-full cursor-pointer h-full min-h-[100px] bg-[#F37321] rounded-lg flex items-center p-4 sm:p-6 gap-3 sm:gap-4">
              <Image
                src="/Hidden/CV.svg"
                alt="Plus Icon"
                width={32}
                height={32}
                className="w-6 h-6 sm:w-8 sm:h-8"
              />
              <p className="text-lg sm:text-xl md:text-2xl uppercase text-white  font-light">
                Change Your Role
              </p>
            </button>
          </>
        ) : (
          <div className="w-full h-full bg-slate-50 rounded-lg flex items-center p-4 sm:p-6 gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-300 rounded-full flex items-center justify-center flex-shrink-0">
              <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex-1 flex gap-2 items-center">
              <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-700 leading-none mb-1 font-big-shoulder">
                {userData?.profileView || 142}
              </div>
              <div className="text-sm sm:text-base text-gray-500 leading-tight">
                People viewed your profile in the last {"1 week"}
              </div>
            </div>
          </div>
        )}
      </div>
      {showUserVerificationModal && (
        <UserVerificationModal
          isOpen={showUserVerificationModal}
          onClose={() => setShowUserVerificationModal(false)}
        />
      )}
    </>
  );
};

export default Grid;