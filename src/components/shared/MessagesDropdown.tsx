import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BadgeCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { formatDistanceToNow } from 'date-fns';
import { chatApi } from '@/lib/api/chat';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const MessagesDropdown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('All');
    const [rooms, setRooms] = useState<any[]>([]);
    const [roomsLoading, setRoomsLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const currentRole = usePathname().split('/')[1];
    const { user: currentUser } = useAuthStore();

    // Fetch chat rooms when dropdown opens
    useEffect(() => {
        if (isOpen) {
            const fetchRooms = async () => {
                setRoomsLoading(true);
                try {
                    const response = await chatApi.getChatRooms('PRIVATE');
                    if (response.success && Array.isArray(response.data.data)) {
                        setRooms(response.data.data);
                    }
                } catch (error) {
                    console.error('Error fetching rooms:', error);
                } finally {
                    setRoomsLoading(false);
                }
            };
            fetchRooms();
        }
    }, [isOpen]);

    const tabs = ['All', 'Brands', 'Influencers'];

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const dropdownVariants = {
        hidden: {
            opacity: 0,
            y: -10,
            scale: 0.95,
            transition: {
                duration: 0.2,
                ease: "easeInOut"
            }
        },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                duration: 0.3,
                ease: "easeOut"
            }
        },
        exit: {
            opacity: 0,
            y: -10,
            scale: 0.95,
            transition: {
                duration: 0.2,
                ease: "easeIn"
            }
        }
    };

    const contentVariants = {
        hidden: {
            opacity: 0,
            transition: {
                duration: 0.1
            }
        },
        visible: {
            opacity: 1,
            transition: {
                delay: 0.1,
                duration: 0.2
            }
        }
    };

    // Get the other user from the chat room based on current user ID
    const getOtherUser = (room: any) => {
        if (!currentUser) return null;

        // Check if current user is the sender
        if (room.sender.id === currentUser.id) {
            return room.receiver;
        }
        // Check if current user is the receiver
        else if (room.receiver.id === currentUser.id) {
            return room.sender;
        }

        return null;
    };

    // Get initials from username
    // const getInitials = (username: string) => {
    //     return username.split('_')[0].substring(0, 2).toUpperCase();
    // };

    // Truncate username after 20 characters
    const truncateUsername = (username: string) => {
        return username.length > 10 ? username.substring(0, 10) + '...' : username;
    };

    // Filter rooms based on active tab
    const getFilteredRooms = () => {
        if (!rooms || !currentUser) return [];

        return rooms.filter((room: any) => {
            const otherUser = getOtherUser(room);
            if (!otherUser) return false;

            switch (activeTab) {
                case 'Brands':
                    return otherUser.role === 'brand';
                case 'Influencers':
                    return otherUser.role === 'influencer';
                default:
                    return true; // 'All' tab
            }
        });
    };

    const filteredRooms = getFilteredRooms();

    // Don't render if no current user
    if (!currentUser) {
        return null;
    }

    return (
        <div className={`relative rounded-lg cursor-pointer ${!isOpen && ''}`} ref={dropdownRef}>
            {/* Trigger Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex cursor-pointer items-center min-w-[22rem] justify-between px-4 py-3 bg-[#2C3E42] text-white border-2 ${isOpen ? 'border-black rounded-b-none border-b-0' : 'border-black'} rounded-lg transition-colors`}
            >
                <span className="font-normal text-base">Messages</span>
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronDown className="w-5 h-5" />
                </motion.div>
            </motion.button>

            {/* Floating Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute top-full -mt-0 right-0 w-[22rem] bg-white rounded-lg rounded-t-none border-2 border-t-0 border-black shadow-xl z-10 overflow-hidden"
                    >
                        <motion.div variants={contentVariants} initial="hidden" animate="visible">
                            {/* Tabs Section */}
                            <div className="p-4 border-b border-gray-200 bg-gray-50">
                                <div className="flex space-x-1 w-full">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            className={`px-3 py-2 w-full text-sm font-normal transition-colors relative cursor-pointer ${activeTab === tab
                                                ? 'text-orange-500'
                                                : 'text-gray-500 hover:text-gray-700'
                                                }`}
                                        >
                                            {tab}
                                            {activeTab === tab && (
                                                <motion.div
                                                    layoutId="activeTab"
                                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 cursor-pointer"
                                                    transition={{ duration: 0.3 }}
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="max-h-80 overflow-y-auto hide-scrollbar">
                                {roomsLoading ? (
                                    <>
                                        {[...Array(3)].map((_, index) => (
                                            <div key={index} className="flex items-center p-4 border-b border-black/40">
                                                <div className="flex-shrink-0 mr-4">
                                                    <Skeleton className="w-14 h-14 rounded-full" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <div className="flex items-center gap-2">
                                                            <Skeleton className="h-6 w-24" />
                                                            <Skeleton className="h-5 w-16" />
                                                        </div>
                                                        <Skeleton className="h-4 w-16" />
                                                    </div>
                                                    <Skeleton className="h-4 w-3/4" />
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                ) : filteredRooms.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500">No messages found</div>
                                ) : (
                                    filteredRooms.slice(0, 4).map((room: any, index: number) => {
                                        const otherUser = getOtherUser(room);
                                        if (!otherUser) return null;

                                        return (
                                            <Link
                                                href={`/${currentRole}/messages`}
                                                key={room.id}
                                            >
                                                <motion.div
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: index * 0.05 + 0.2 }}
                                                    className="flex items-center p-4 border-b border-black/40 hover:bg-gray-50 transition-colors"
                                                >
                                                    <div className="flex-shrink-0 mr-4">
                                                        <div className="relative">
                                                            <div className="w-14 h-14 bg-teal-600 rounded-full flex items-center justify-center">
                                                                {/* {otherUser?.influencer?.profilePicture || otherUser?.brand?.profilePicture ? ( */}
                                                                    <img
                                                                        src={otherUser?.influencer?.profilePicture || otherUser?.brand?.brandLogo || "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg"}
                                                                        alt="Profile"
                                                                        className="w-14 h-14 rounded-full object-cover"
                                                                    />
                                                                {/* ) : (
                                                                    <span className="text-white text-sm font-medium">
                                                                        {getInitials(otherUser.username)}
                                                                    </span> */}
                                                                {/* )} */}
                                                            </div>
                                                            {/* Unread message indicator */}
                                                            {room.unreadMessageCount > 0 && (
                                                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                                                                    <span className="text-white text-xs font-medium">
                                                                        {room.unreadMessageCount > 9 ? '9+' : room.unreadMessageCount}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-4 justify-between mb-1">
                                                            <div className="flex items-center">
                                                                <h4 className="text-lg text-gray-900 mr-2 truncate">
                                                                    {truncateUsername(otherUser?.influencer?.fullName ? otherUser?.influencer?.fullName : otherUser?.brand?.fullName || otherUser?.username)}
                                                                </h4>
                                                                {otherUser.role && (
                                                                    <div className="flex items-center justify-center mr-2">
                                                                        <BadgeCheck className="w-5 h-5 fill-cyan-500 text-white rounded-full" />
                                                                    </div>
                                                                )}
                                                                <span className="px-1 py-0.5 text-xs  border border-black capitalize">
                                                                    {otherUser?.influencer?.category || otherUser?.brand?.category || 'Brand'}
                                                                </span>
                                                            </div>
                                                            <span className="text-sm text-gray-500 truncate">
                                                                {room.lastMessage?.createdAt
                                                                    ? formatDistanceToNow(new Date(room.lastMessage.createdAt), { addSuffix: true })
                                                                    : formatDistanceToNow(new Date(room.updatedAt), { addSuffix: true })
                                                                }
                                                            </span>
                                                        </div>
                                                        {/* Last message preview */}
                                                        <p className="text-sm text-gray-600 truncate">
                                                            {room.lastMessage?.content || 'No messages yet'}
                                                        </p>
                                                    </div>
                                                </motion.div>
                                            </Link>
                                        );
                                    })
                                )}
                            </div>

                            {/* Footer */}
                            <div className="bg-white flex items-center justify-between gap-2">
                                <div className='w-full relative flex items-center justify-start px-2'>
                                    <div className='relative flex items-center'>
                                        {filteredRooms.slice(4, 7).map((room: any, index: number) => {
                                            const otherUser = getOtherUser(room);
                                            return (
                                                <div 
                                                    key={room.id}
                                                    className={`${index > 0 ? `-ml-4` : ''} relative`}
                                                >
                                                    <Image 
                                                        src={otherUser?.influencer?.profilePicture || otherUser?.brand?.brandLogo || "https://img.freepik.com/free-vector/illustration-businessman_53876-5856.jpg"} 
                                                        alt="Profile" 
                                                        width={40} 
                                                        height={40} 
                                                        className="h-10 w-10 rounded-full border border-white"
                                                    />
                                                </div>
                                            );
                                        })}
                                        {filteredRooms.length > 7 && (
                                            <div className='text-sm h-10 w-10 rounded-full shrink-0 bg-orange-500 text-white flex items-center justify-center -ml-4 relative border border-white'>
                                                +{filteredRooms.length - 7}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <Link href={`/${currentRole}/messages`} className="w-full p-4 text-center cursor-pointer text-orange-500 text-sm font-normal hover:text-orange-600 transition-colors">
                                    View All
                                </Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MessagesDropdown;