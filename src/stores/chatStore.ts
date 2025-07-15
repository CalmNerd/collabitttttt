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
    updateRoomWithMessage: (roomId: string, message: Message) => void;
    updateRoomFromChatUpdate: (updatedRoom: ChatRoom) => void;
    setCurrentRoom: (room: ChatRoom | null) => void;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    setHasMoreMessages: (hasMore: boolean) => void;
    setCurrentPage: (page: number) => void;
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

    updateRoomWithMessage: (roomId, message) => {
        set((state) => {
            const updatedRooms = [...state.rooms];
            const roomIndex = updatedRooms.findIndex(room => room.roomId === roomId);
            
            if (roomIndex > -1) {
                // Move the room to the top and update last message info
                const room = updatedRooms[roomIndex];
                const updatedRoom = {
                    ...room,
                    lastMessage: {
                        content: message.content,
                        createdAt: message.createdAt || new Date().toISOString(),
                    },
                    updatedAt: message.createdAt || new Date().toISOString(),
                    unreadMessageCount: (room.unreadMessageCount || 0) + 1
                };
                
                // Remove from current position and add to top
                updatedRooms.splice(roomIndex, 1);
                updatedRooms.unshift(updatedRoom);
                
                return { rooms: updatedRooms };
            }
            
            return { rooms: state.rooms };
        });
    },

    updateRoomFromChatUpdate: (updatedRoom) => {
        set((state) => {
            const updatedRooms = [...state.rooms];
            const roomIndex = updatedRooms.findIndex(room => room.roomId === updatedRoom.roomId);
            
            if (roomIndex > -1) {
                // Update the room and move it to top if it has new activity
                const currentRoom = updatedRooms[roomIndex];
                const shouldMoveToTop = updatedRoom.updatedAt > currentRoom.updatedAt;
                
                // Update the room data
                updatedRooms[roomIndex] = {
                    ...currentRoom,
                    ...updatedRoom,
                    // Preserve some local state that might not come from server
                    unreadMessageCount: updatedRoom.unreadMessageCount ?? currentRoom.unreadMessageCount
                };
                
                // Move to top if there's new activity
                if (shouldMoveToTop) {
                    const room = updatedRooms[roomIndex];
                    updatedRooms.splice(roomIndex, 1);
                    updatedRooms.unshift(room);
                }
                
                return { rooms: updatedRooms };
            }
            
            return { rooms: state.rooms };
        });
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