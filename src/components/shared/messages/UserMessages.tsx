"use client";

import React, { useState, useEffect } from "react";
import ProfileCards from "./components/profile-cards";
import ChatHeader from "./components/chat-header";
import UserChat from "./components/user-chat";
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
// import { useChatStore } from "@/stores/chatStore";
import { unlockedApi } from "@/lib/api/unlocked";
import InfiniteScroll from "react-infinite-scroll-component";
// import axios from "axios";
import { useChat } from '@/hooks/useChat';
import CategoryFilter from "./components/category-filter";
import SearchInput from "./components/search-input";
import { User } from "@/lib/types/auth";

interface Profile {
  id: number;
  name: string;
  messages: number;
  time: number;
  imageSource: string;
  influencerId?: number;
  user?: User;
  bio?: string | null;
  followerCount?: number;
  category?: string;
  lastMessage?: string;
  unreadCount?: number;
  role?: string;
}

function formatTimeAgo(dateString: string): string {
  const now = Date.now();
  const updated = new Date(dateString).getTime();
  const diffMs = now - updated;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) {
    return `${diffMins <= 0 ? 1 : diffMins}m`;
  } else if (diffHours < 24) {
    return `${diffHours}h`;
  } else {
    return `${diffDays}d`;
  }
}

// Helper to create a mock ChatRoom for unlocked influencer
function createMockChatRoomFromProfile(profile: Profile, currentUser: any): any {
  // The ChatHeader expects a ChatRoom object with sender/receiver as User
  // We'll use the current user as sender, and the influencer as receiver
  return {
    id: -1,
    roomId: '',
    type: 'PRIVATE',
    status: 'PENDING',
    updatedAt: new Date().toISOString(),
    sender: {
      id: currentUser?.id ?? 0,
      username: currentUser?.username ?? 'You',
      email: currentUser?.email ?? '',
      role: currentUser?.role ?? 'user',
      createdAt: currentUser?.createdAt ?? '',
      updateAt: currentUser?.updateAt ?? '',
      hasCompletedOnboarding: true,
      influencer: currentUser?.influencer,
      brand: currentUser?.brand,
    },
    receiver: {
      id: profile.id,
      username: profile.user?.username,
      email: '',
      role: 'influencer',
      createdAt: '',
      updateAt: '',
      hasCompletedOnboarding: true,
      influencer: {
        influencerId: profile.influencerId ?? profile.id,
        fullName: profile.name,
        bio: profile.bio ?? '',
        followerCount: profile.followerCount ?? 0,
        niche: [],
        socialMediaUrl: null,
        gender: null,
        age: null,
        profilePicture: profile.imageSource,
        coverImage: null,
        baseFare: 0,
        phone: null,
        city: null,
        state: null,
        country: null,
        zipCode: null,
        countryCode: null,
        metaConnectionData: null,
        category: profile.category ?? '',
        isPurchased: false,
        isAddedToCart: false,
        isAddedToWishlist: false,
        collaborations: [],
        user: undefined,
      },
      brand: undefined,
    },
    lastMessage: undefined,
    unreadMessageCount: 0,
  };
}

const UserMessages = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const influencerIdFromUrl = searchParams.get('influencerId');
  const typeFromUrl = searchParams.get('type');
  const isFromProfile = !!influencerIdFromUrl && typeFromUrl === 'PRIVATE';

  // Auth state
  const { token: storeToken, user } = useAuthStore();
  const { token: hookToken } = useAuth();
  const { fetchUserData } = useUser();
  const { userData } = useUserStore();
  const authToken = storeToken || hookToken;
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  // Component state
  const [selectedTab, setSelectedTab] = useState(isFromProfile ? "Inbox" : "General");
  const [selectedId, setSelectedId] = useState<number | undefined>(
    influencerIdFromUrl ? parseInt(influencerIdFromUrl, 10) : undefined
  );
  const [unlockedInfluencers, setUnlockedInfluencers] = useState<Profile[]>([]);
  const [loadingUnlocked, setLoadingUnlocked] = useState(true);
  const [showChat, setShowChat] = useState(!!influencerIdFromUrl && window.innerWidth >= 768);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [waitingForSpecificRoom, setWaitingForSpecificRoom] = useState(false);
  const [roomNotFound, setRoomNotFound] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Chat hook
  const {
    socket,
    isConnected,
    error: chatError,
    connectSocket,
    clearError,
    rooms,
    //  currentRoom,
    // messages,
    hasMoreMessages,
    currentPage,
    joinRoom,
    leaveRoom,
    // sendMessage,
    fetchChatRooms,
    // fetchMessages,
    findRoomByUserId,
    initiateDirectChat,
    // resetUnreadCount,
    //  setCurrentRoom,
  } = useChat(selectedCategory);

  // Loading state
  // const [isLoading, setIsLoading] = useState(false);
  // const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [roomsLoading] = useState(false);

  // Check auth and initialize socket
  useEffect(() => {
    if (!authToken) {
      return;
    }

    if (!user && !userData) {
      fetchUserData();
    }

    setIsAuthChecked(true);

    // Connect socket if not already connected
    if (!isConnected && authToken) {
      connectSocket(authToken);
    }
  }, [authToken, router, connectSocket, isConnected, user, userData, fetchUserData]);

  // Fetch current user
  // useEffect(() => {
  //   if (!isAuthChecked || !authToken) return;

  //   const fetchCurrentUser = async () => {
  //     try {
  //       console.log('Fetching current user data');
  //       const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/me`, {
  //         headers: {
  //           "Authorization": `Bearer ${authToken}`
  //         }
  //       });

  //       if (response.data.success) {
  //         console.log('Current user data fetched successfully:', response.data.data.id);
  //         setCurrentUserId(response.data.data.id);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching current user:', error);
  //     }
  //   };

  //   fetchCurrentUser();
  // }, [authToken, isAuthChecked]);
  useEffect(() => {
    if (!isAuthChecked || !authToken || !user) return;
    setCurrentUserId(user?.id);
  }, [authToken, isAuthChecked, user]);

  // Fetch unlocked influencers
  useEffect(() => {
    if (!isAuthChecked || !authToken) return;

    const fetchUnlockedInfluencers = async () => {
      try {
        setLoadingUnlocked(true);
        const response = await unlockedApi.getRecentInfluencers();
        if (response.success) {
          const transformedProfiles: Profile[] = response.data.map((influencer) => ({
            id: influencer.user?.id ?? influencer.influencerId,
            influencerId: influencer.influencerId,
            name: influencer.fullName ?? 'Unknown',
            messages: 0,
            time: 1,
            imageSource: influencer.profilePicture || "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg",
            bio: influencer.bio || undefined,
            followerCount: influencer.followerCount ?? 0,
            category: influencer.category || undefined,
            user: influencer.user,
          }));
          setUnlockedInfluencers(transformedProfiles);
        }
      } catch {
        // Error handling is kept without console.log
      } finally {
        setLoadingUnlocked(false);
      }
    };

    fetchUnlockedInfluencers();
  }, [authToken, isAuthChecked]);

  // Handle mobile check
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Reset sidebar visibility based on screen size
  useEffect(() => {
    if (isMobile) {
      if (selectedId) {
        setShowChat(true);
        setShowSidebar(false);
      } else {
        setShowSidebar(true);
        setShowChat(false);
      }
    } else {
      setShowSidebar(true);
      setShowChat(!!selectedId);
    }
  }, [isMobile, selectedId]);

  // Handle direct navigation to specific chat room
  useEffect(() => {
    if (!isAuthChecked || !authToken || !isConnected || !currentUserId) {
      console.log('Not ready to handle direct navigation:', {
        isAuthChecked,
        hasAuthToken: !!authToken,
        isConnected,
        currentUserId
      });
      return;
    }

    // If user navigated directly to a specific chat room
    if (isFromProfile && selectedId && influencerIdFromUrl) {
      console.log('Handling direct navigation to chat room:', {
        selectedId,
        influencerIdFromUrl
      });
      setWaitingForSpecificRoom(true);

      initiateDirectChat(selectedId, 'PRIVATE')
        .then(room => {
          if (room) {
            console.log('Found existing room:', room);
            setShowChat(true);
            if (isMobile) {
              setShowSidebar(false);
            }
            setWaitingForSpecificRoom(false);
            setRoomNotFound(false);
          } else {
            console.log('Room not found, needs to be created');
            setWaitingForSpecificRoom(false);
            setRoomNotFound(true);
          }
        })
        .catch((error) => {
          console.error('Error initiating direct chat:', error);
          setWaitingForSpecificRoom(false);
          setRoomNotFound(true);
        });
    }
  }, [isAuthChecked, authToken, isConnected, currentUserId, isFromProfile, selectedId, influencerIdFromUrl, initiateDirectChat, isMobile]);

  // Request chat history when switching to Inbox tab, category changes, or search query changes
  useEffect(() => {
    if (selectedTab === "Inbox" && isConnected && socket) {
      console.log('Requesting chat history for Inbox tab with category and search:', selectedCategory, searchQuery);
      fetchChatRooms("PRIVATE", 1, selectedCategory, searchQuery);
    }
  }, [selectedTab, isConnected, socket, fetchChatRooms, selectedCategory, searchQuery]);

  const loadMoreChats = () => {
    if (hasMoreMessages && !roomsLoading && socket && isConnected) {
      console.log('Loading more chats:', { currentPage, selectedCategory, searchQuery });
      fetchChatRooms("PRIVATE", currentPage + 1, selectedCategory, searchQuery);
    }
  };

  // Handle cleanup when component unmounts
  useEffect(() => {
    const cleanup = () => {
      // Leave current room if any
      if (selectedId && currentUserId) {
        const currentRoom = findRoomByUserId(selectedId);
        if (currentRoom) {
          console.log('Leaving room on unmount:', currentRoom.roomId);
          leaveRoom(currentUserId, currentRoom.roomId, "PRIVATE");
        }
      }
    };

    // Only run cleanup when the component unmounts
    return () => {
      cleanup();
    };
  }, []); // Empty dependency array to only run on unmount

  // Handle room switching
  useEffect(() => {
    let previousId: number | undefined;

    return () => {
      // Only leave the room if we're switching to a different room
      if (previousId && previousId !== selectedId && currentUserId) {
        const previousRoom = findRoomByUserId(previousId);
        if (previousRoom) {
          console.log('Leaving previous room on switch:', previousRoom.roomId);
          leaveRoom(currentUserId, previousRoom.roomId, "PRIVATE");
        }
      }
      previousId = selectedId;
    };
  }, [selectedId, currentUserId, findRoomByUserId, leaveRoom]);

  // Handle category change
  const handleCategoryChange = (category: string) => {
    console.log('Changing category to:', category);

    // Leave current room if any
    if (selectedId && currentUserId) {
      const currentRoom = findRoomByUserId(selectedId);
      if (currentRoom) {
        console.log('Leaving current room on category change:', currentRoom.roomId);
        leaveRoom(currentUserId, currentRoom.roomId, "PRIVATE");
      }
    }

    // Reset chat state
    setSelectedId(undefined);
    setRoomNotFound(false);
    setSelectedCategory(category);
    setSearchQuery(""); // Reset search query when changing category

    // Reset chat view
    setShowChat(false);
    if (isMobile) {
      setShowSidebar(true);
    }
  };

  const handleCardSelection = (id: number) => {
    console.log('Handling card selection:', id);

    // If there's a currently selected room, leave it first
    if (selectedId && currentUserId && selectedId !== id) {
      const currentRoom = findRoomByUserId(selectedId);
      if (currentRoom) {
        console.log('Leaving current room:', currentRoom.roomId);
        leaveRoom(currentUserId, currentRoom.roomId, "PRIVATE");
      }
    }

    setSelectedId(id);
    setRoomNotFound(false);
    console.log('Joining new room:', id);
    joinRoom(id, "PRIVATE");

    // Reset unread count for the selected user
    // resetUnreadCount(id);

    // For mobile, immediately hide sidebar and show chat
    if (isMobile) {
      setTimeout(() => {
        setShowSidebar(false);
        setShowChat(true);
      }, 0);
    } else {
      setShowChat(true);
    }
  };

  // Handle tab switching and room leaving
  const handleTabClick = (tab: string) => {
    console.log('Switching to tab:', tab);

    // Leave current room if any
    if (selectedId && currentUserId) {
      const currentRoom = findRoomByUserId(selectedId);
      if (currentRoom) {
        console.log('Leaving current room on tab switch:', currentRoom.roomId);
        leaveRoom(currentUserId, currentRoom.roomId, "PRIVATE");
      }
    }

    setSelectedTab(tab);
    setSelectedId(undefined);
    setRoomNotFound(false);
    setSearchQuery(""); // Reset search query when switching tabs

    // For mobile, show sidebar and hide chat when switching tabs
    if (isMobile) {
      setShowSidebar(true);
      setShowChat(false);
    } else {
      setShowChat(false);
    }
  };

  const toggleSidebar = () => {
    // For mobile, toggle between sidebar and chat
    if (isMobile) {
      setShowSidebar(true);
      setShowChat(false);
    }
  };

  // Helper to get the correct userData for ChatHeader
  const getChatHeaderUserData = () => {
    // Try to find the room for the selectedId
    const room = rooms.find(room => {
      const otherUser = room.sender.id === currentUserId ? room.receiver : room.sender;
      return otherUser.id === selectedId;
    });
    if (room) return room;

    // If in General tab and selectedId, use unlocked influencer profile
    if (selectedTab === 'General' && selectedId) {
      const profile = unlockedInfluencers.find(p => p.id === selectedId);
      if (profile && (user || userData)) {
        // Prefer userData from useUser, fallback to user from store
        const currentUser = userData || user;
        return createMockChatRoomFromProfile(profile, currentUser);
      }
    }
    return undefined;
  };

  // Helper function to check if item matches search query
  const matchesSearch = (name: string) => {
    if (!searchQuery) return true;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // Handle search query changes
  const handleSearchChange = (query: string) => {
    // If user is in a chat room and starts searching, leave the room
    if (selectedId && query.trim() !== searchQuery.trim()) {
      console.log('User started searching while in chat room, leaving room');
      
      // Leave current room if any
      if (currentUserId) {
        const currentRoom = findRoomByUserId(selectedId);
        if (currentRoom) {
          console.log('Leaving current room due to search:', currentRoom.roomId);
          leaveRoom(currentUserId, currentRoom.roomId, "PRIVATE");
        }
      }

      // Reset chat state
      setSelectedId(undefined);
      setRoomNotFound(false);
      setShowChat(false);
      if (isMobile) {
        setShowSidebar(true);
      }
    }
    
    setSearchQuery(query);
  };

  // Show loading state while checking auth
  if (!isAuthChecked) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F37321]"></div>
      </div>
    );
  }

  // Return null if no auth token
  if (!authToken) {
    return null;
  }



  return (
    <div className="flex flex-col md:flex-row max-h-[calc(100vh-75px)] lg:h-screen h-full max-w-[90rem] mx-auto w-full">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'flex' : 'hidden'} flex-col h-[calc(100vh-75px)] md:h-auto md:w-[40%] lg:w-1/3 md:border-r-2 border-gray-500 px-4`}>
        <p className="uppercase text-xl md:text-3xl lg:text-4xl font-bold text-[#2B3D41] font-big-shoulder mt-4">
          MESSAGES
        </p>
        <div className="flex mt-4">
          <button
            className={`flex-1 cursor-pointer text-center border-b-2 py-2 font-bold focus:outline-none ${selectedTab === "General"
              ? "text-[#F37321] font-bold border-[#F37321]"
              : "text-[#8F8FA2] border-transparent"
              }`}
            onClick={() => handleTabClick("General")}
          >
            Unlocked Influencers
          </button>
          <button
            className={`flex-1 cursor-pointer text-center border-b-2 py-2 font-bold focus:outline-none ${selectedTab === "Inbox"
              ? "text-[#F37321] font-bold border-[#F37321]"
              : "text-[#8F8FA2] border-transparent"
              }`}
            onClick={() => handleTabClick("Inbox")}
          >
            Inbox
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <SearchInput
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            placeholder={`Search ${selectedTab === "General" ? "unlocked influencers" : "conversations"}...`}
          />
          <CategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>

        <div className="flex flex-col gap-3 mt-4 p-0 overflow-y-auto h-[calc(100%-180px)] hide-scrollbar">
          {selectedTab === "General" ? (
            <>
              {loadingUnlocked ? (
                <div className="flex justify-center items-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F37321]"></div>
                </div>
              ) : unlockedInfluencers.length > 0 ? (
                (() => {
                  const filteredInfluencers = unlockedInfluencers
                    .filter(profile =>
                      (selectedCategory === "All" || profile.category?.toLowerCase() === selectedCategory.toLowerCase()) &&
                      matchesSearch(profile.name)
                    );

                  return filteredInfluencers.length > 0 ? (
                    filteredInfluencers.map((profile) => (
                      <ProfileCards
                        key={profile.id}
                        id={profile.id}
                        name={profile.name}
                        messages={profile.messages}
                        time={profile.time + 'd'}
                        image={profile.imageSource}
                        selectedId={selectedId}
                        setSelectedId={handleCardSelection}
                        category={profile.category || profile.role || "user"}
                      />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10">
                      <p className="text-gray-500 font-medium">
                        {searchQuery
                          ? `No ${selectedCategory.toLowerCase()} influencers found matching "${searchQuery}"`
                          : `No ${selectedCategory.toLowerCase()} influencers found`
                        }
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div className="flex flex-col items-center justify-center py-10">
                  <p className="text-gray-500 font-medium">No unlocked influencers yet</p>
                </div>
              )}
            </>
          ) : (
            <div
              id="scrollableDiv"
              className="flex flex-col gap-3 p-0 overflow-y-auto h-full hide-scrollbar"
            >
              <InfiniteScroll
                dataLength={rooms.length}
                next={loadMoreChats}
                hasMore={hasMoreMessages}
                loader={
                  <div className="flex justify-center items-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#F37321]"></div>
                  </div>
                }
                scrollableTarget="scrollableDiv"
                className="flex flex-col gap-3"
              >
                {roomsLoading && rooms.length === 0 ? (
                  <div className="flex justify-center items-center py-10">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F37321]"></div>
                  </div>
                ) : rooms.length > 0 ? (
                  (() => {
                    const filteredRooms = rooms.filter(room => {
                      if (!room) return false;
                      if (!room.id || !room.roomId) return false;
                      if (!room.sender || !room.sender.id || !room.sender.username) return false;
                      if (!room.receiver || !room.receiver.id || !room.receiver.username) return false;

                      const otherUser = room.sender.id === currentUserId ? room.receiver : room.sender;
                      const userName = otherUser.influencer
                        ? otherUser.influencer.fullName || otherUser.username
                        : otherUser.brand?.fullName || otherUser.username || 'Unknown User';

                      // Only apply search filter (category filtering is now done server-side)
                      if (!matchesSearch(userName)) {
                        return false;
                      }

                      return true;
                    });

                    return filteredRooms.length > 0 ? (
                      filteredRooms.map((room) => {
                        try {
                          const otherUser = room.sender.id === currentUserId ? room.receiver : room.sender;
                          const lastMessage = room.lastMessage?.content || '';
                          const unreadCount = room.unreadMessageCount || 0;

                          return (
                            <div className="space-y-2" key={room.id}>
                              <ProfileCards
                                key={room.id}
                                id={otherUser.id}
                                name={
                                  otherUser.influencer
                                    ? otherUser.influencer.fullName || otherUser.username
                                    : otherUser.brand?.fullName || otherUser.username || 'Unknown User'
                                }
                                messages={0}
                                time={formatTimeAgo(room.lastMessage?.createdAt || room.updatedAt || "1d")}
                                image={otherUser.influencer?.profilePicture || otherUser.brand?.profilePicture || "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg"}
                                selectedId={selectedId}
                                setSelectedId={handleCardSelection}
                                category={otherUser.influencer?.category || otherUser.role || "user"}
                                lastMessage={lastMessage}
                                unreadCount={unreadCount}
                              />
                            </div>
                          );
                        } catch {
                          return null;
                        }
                      }).filter(Boolean)
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10">
                        <p className="text-gray-500 font-medium">
                          {searchQuery
                            ? `No conversations found matching "${searchQuery}"`
                            : `No conversations found`
                          }
                        </p>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center py-10">
                    <p className="text-gray-500 font-medium">No messages yet</p>
                  </div>
                )}
              </InfiniteScroll>
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className={`${isMobile && showSidebar ? 'hidden' : 'flex'} flex-col w-full md:w-[60%] lg:w-2/3 h-full relative`}>
        {showChat && selectedId ? (
          <>
            <ChatHeader
              userData={getChatHeaderUserData()}
              showSidebar={showSidebar}
              toggleSidebar={toggleSidebar}
              currentUserId={currentUserId}
            />
            <div className="flex-1 overflow-hidden">
              <UserChat
                socket={socket}
                selectedId={selectedId}
                currentUserId={currentUserId}
              />
            </div>
          </>
        ) : waitingForSpecificRoom ? (
          <div className="flex flex-col justify-center items-center h-full">
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F37321] mb-4"></div>
              <h2 className="text-2xl font-bold text-gray-800">Loading conversation...</h2>
              <p className="mt-2 text-gray-600">
                Connecting to the chat room
              </p>
            </div>
          </div>
        ) : roomNotFound ? (
          <div className="flex flex-col justify-center items-center h-full">
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-800">Conversation not found</h2>
              <p className="mt-2 text-gray-600">
                The requested chat room could not be found or you don&apos;t have access to it.
              </p>
              <button
                onClick={() => {
                  setRoomNotFound(false);
                  setSelectedId(undefined);
                  setShowChat(false);
                  if (isMobile) {
                    setShowSidebar(true);
                  }
                }}
                className="mt-4 px-4 py-2 bg-[#F37321] text-white rounded-lg hover:bg-[#e65a0d] transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center h-full">
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-800">Select a conversation</h2>
              <p className="mt-2 text-gray-600">
                Choose a user from the sidebar to start chatting
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Error Toast with retry option */}
      {chatError && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg max-w-sm z-50">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-red-800">Connection Error</p>
              <p className="text-sm text-red-700 mt-1">{chatError}</p>
              <div className="mt-3 flex space-x-2">
                <button
                  onClick={() => window.location.reload()}
                  className="text-xs bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Retry
                </button>
                <button
                  onClick={clearError}
                  className="text-xs bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMessages;

