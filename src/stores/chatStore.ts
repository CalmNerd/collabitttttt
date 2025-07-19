import { create } from 'zustand';
import { ChatRoom, Message } from '@/lib/types/chat';

interface ChatState {
    // Room state
    rooms: ChatRoom[];
    currentRoom: ChatRoom | null;
    
    // Messages state
    messages: Message[];
    hasMoreMessages: boolean;
    currentPage: number;
    
    // Actions
    setRooms: (rooms: ChatRoom[] | ((currentRooms: ChatRoom[]) => ChatRoom[])) => void;
    updateRooms: (updatedRoom: ChatRoom) => void;
    setCurrentRoom: (room: ChatRoom | null) => void;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    setHasMoreMessages: (hasMore: boolean) => void;
    setCurrentPage: (page: number) => void;
    resetUnreadCount: (userId: number) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    // Room state
    rooms: [],
    currentRoom: null,
    
    // Messages state
    messages: [],
    hasMoreMessages: true,
    currentPage: 1,
    
    // Actions
    setRooms: (rooms) => {
        if (typeof rooms === 'function') {
            set((state) => ({ rooms: rooms(state.rooms) }));
        } else {
            set({ rooms });
        }
    },

    updateRooms: (updatedRoom) => {
        set((state) => ({
            rooms: state.rooms.map(room => 
                room.roomId === updatedRoom.roomId ? updatedRoom : room
            ).sort((a, b) => 
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )
        }));
    },

    resetUnreadCount: (userId: number) => {
        set((state) => ({
            rooms: state.rooms.map(room => {
                // Check if this room contains the specified user
                if (room.sender.id === userId || room.receiver.id === userId) {
                    return { ...room, unreadMessageCount: 0 };
                }
                return room;
            })
        }));
    },



    setCurrentRoom: (room) => {
        set({ currentRoom: room });
    },

    setMessages: (messages) => {
        set({ messages });
    },

    addMessage: (message) => {
        set((state) => ({ 
            messages: [...state.messages, message] 
        }));
    },

    setHasMoreMessages: (hasMore) => {
        set({ hasMoreMessages: hasMore });
    },

    setCurrentPage: (page) => {
        set({ currentPage: page });
    },
})); 