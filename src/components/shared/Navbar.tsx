"use client";
import { LogOut } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { useLogout } from "@/hooks/useLogout";
import { useCartWishlistStore } from "@/stores/cartWishlistStore";
import { formatItemCount } from "@/lib/utils";
import { useUserStore } from "@/stores/userStore";
import { useCampaignStore } from "@/stores/campaignStore";

const Navbar = () => {
  const { logout } = useLogout();
  const pathname = usePathname();
  const router = useRouter();
  const currentRole = pathname.split('/')[1]; // first segment of the path
  const { cartCount, wishlistCount } = useCartWishlistStore();
  const { userData } = useUserStore();
  const { reset: resetCampaignStore } = useCampaignStore();

  // Check if we're on a role-based route
  const isRoleBasedRoute = ['influencer', 'user', 'brand'].includes(currentRole);

  // State to manage the navbar's visibility
  const [nav, setNav] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Handle logo click to navigate and refresh
  const handleLogoClick = () => {
    const targetPath = isRoleBasedRoute ? `/${currentRole}` : '/';
    router.push(targetPath);
    router.refresh();
  };

  // Toggle function to handle the navbar's display
  const handleNav = () => {
    setNav(!nav);
  };

  // Update handleLogout to show modal first
  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  // Add function to confirm logout
  const confirmLogout = () => {
    logout();
    setShowLogoutModal(false);
  };

  // Handle navigation with campaign store reset
  const handleNavigation = (path: string) => {
    if (path.includes('/campaigns')) {
      resetCampaignStore();
    }
    router.push(path);
  };

  const navItems = [
    // ...(currentRole === 'brand' ? [
    //   { id: 7, text: "Applicants", path: `/${currentRole}/applicants`, icon: <Users className="w-4 h-4"/> },
    // ] : []),
    ...(currentRole !== 'user' ? [
      { id: 2, text: "Chat", path: `/${currentRole}/messages` },
    ] : []),
    ...(currentRole !== 'user' ? [
      { id: 3, text: "Cart", path: `/${currentRole}/cart`, count: cartCount },
    ] : []),
    ...(currentRole !== 'user' ? [
      { id: 4, text: "Wishlist", path: `/${currentRole}/wishlist`, count: wishlistCount },
    ] : []),
    { id: 5, text: "Marketplace", path: `/${currentRole}/marketplace` },
    { id: 6, text: "Campaigns", path: `/${currentRole}/campaigns` },
  ];

  return (
    <div className="bg-black sticky top-0 z-50 border-b border-gray-800 w-full max-w-[90rem] mx-auto">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center ${isRoleBasedRoute ? 'justify-between' : 'justify-center'} h-16`}>
          {/* Logo - Left */}
          <div className="flex-shrink-0">
            <button onClick={handleLogoClick} className="cursor-pointer">
              <Image src="/logo.png" className="w-36" alt="Collabit Logo" width={144} height={40} />
            </button>
          </div>

          {isRoleBasedRoute && (
            <>
              {/* Center Section - Search and Navigation */}
              <div className="hidden lg:flex flex-1 items-center justify-center space-x-8">
                {/* <div className="relative max-w-md w-full">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      className="w-5 h-5 text-gray-400"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="search"
                    className="w-full bg-gray-900 rounded-lg pl-10 pr-4 py-2 text-sm text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-gray-800"
                    placeholder="Search..."
                  />
                </div> */}

                <div className="flex items-center space-x-4 ">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleNavigation(item.path)}
                      className="px-3 cursor-pointer py-2 flex items-center gap-1 rounded-md text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-900 transition-colors relative"
                    >
                      {item.text}
                      {item.count !== undefined && item.count > 0 && (
                        <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center min-w-[20px]">
                          {formatItemCount(item.count)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4">
                {/* Right Section - Profile and Logout */}
                <div className="flex items-center justify-end space-x-4">
                  <div className="flex items-center space-x-3">
                    {currentRole !== 'brand' && (
                      <button
                        onClick={() => {
                          router.push(`/${currentRole}/profile`)
                        }}
                        className="cursor-pointer relative rounded-full border border-gray-800 overflow-hidden transition-colors hover:bg-gray-900"
                      >
                        <Image src={userData?.influencer?.profilePicture || "/Profile/Profileshow.png"} alt="Profile" width={32} height={32} className="rounded-full w-8 h-8 shrink-0 object-cover" />

                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="p-2 rounded-full cursor-pointer hover:bg-gray-900 transition-colors group"
                      title="Logout"
                    >
                      <LogOut className="h-5 w-5 text-gray-400 group-hover:text-white" />
                    </button>
                  </div>
                </div>

                {/* Mobile menu button */}
                <div className="lg:hidden">
                  <button
                    onClick={handleNav}
                    aria-expanded={nav}
                    aria-label="Toggle navigation menu"
                    className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-900 focus:outline-none"
                  >
                    {nav ? (
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

            </>
          )}
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isRoleBasedRoute && (
        <div className={`lg:hidden ${nav ? 'block' : 'hidden'}`}>
          <div className="px-2 pt-2 pb-3 space-y-1 bg-gray-900">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.path)}
                className="block cursor-pointer w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-900 relative"
              >
                <div className="flex items-center gap-2">
                  {item.text}
                  {item.count !== undefined && item.count > 0 && (
                    <span className="bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center min-w-[20px]">
                      {formatItemCount(item.count)}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-black p-6 rounded-lg shadow-xl border border-gray-800">
            <h3 className="text-lg font-medium text-gray-300 mb-4">Confirm Logout</h3>
            <p className="text-gray-400 mb-6 ">Are you sure you want to logout?</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="cursor-pointer px-4 py-2  text-sm font-medium text-gray-300 hover:text-white bg-gray-900 rounded-md hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="cursor-pointer px-4  py-2 text-sm font-medium text-white bg-[#F37321] rounded-md transition-colors focus:ring-2"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;