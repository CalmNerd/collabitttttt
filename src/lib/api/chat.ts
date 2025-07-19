import api from './axios';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { Socket, io } from 'socket.io-client';
import { ChatRoomListResponse, ChatRoomResponse, DeleteResponse, MessageListResponse, MessageResponse, RoomType } from '../types/chat';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

interface ChatHistoryRequest {
    type: RoomType;
    page?: number;
    receiverId?: number;
    name?: string;
    influencerType?: string;
}

export const createSocketConnection = (token: string): Socket => {
    console.log('Creating socket connection...', { url: SOCKET_URL });
    const socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
    });

    // Add connection event logging
    socket.on('connect', () => {
        console.log('Socket connected successfully', { socketId: socket.id });
    });

    socket.on('disconnect', (reason) => {
        console.log('Socket disconnected', { reason });
    });

    socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
    });

    return socket;
};

export const chatApi = {
    // Socket Events
    socketEvents: {
        emit: {
            joinPrivateChat: (socket: Socket, data: { receiverId: number; type: RoomType }) => {
                console.log('Emitting join-private-chat:', data);
                socket.emit('join-private-chat', data);
            },
            leavePrivateChat: (socket: Socket, data: { senderId: number; roomId: string; type: RoomType }) => {
                console.log('Emitting leave-private-chat:', data);
                socket.emit('leave-private-chat', data);
            },
            sendMessage: (socket: Socket, data: { receiverId: number; roomId: string; content: string; type: RoomType }) => {
                console.log('Emitting new-message:', data);
                socket.emit('new-message', data);
            },
            requestChatHistory: (socket: Socket, data: ChatHistoryRequest) => {
                console.log('Emitting chat-history request:', data);
                socket.emit('chat-history', data);
            },
            typing: (socket: Socket, data: { receiverId: number; type: RoomType; roomId: string }) => {
                console.log('Emitting typing:', data);
                socket.emit('typing', data);
            },
            stopTyping: (socket: Socket, data: { receiverId: number; type: RoomType; roomId: string }) => {
                console.log('Emitting stop-typing:', data);
                socket.emit('stop-typing', data);
            },
            termsCondition: (socket: Socket, data: { senderId: number; roomId: string; termAndCondition: boolean; type: RoomType }) => {
                console.log('Emitting terms-condition:', data);
                socket.emit('terms-condition', data);
            }
        },
        listen: {
            onMessage: (socket: Socket, callback: (message: any) => void) => {
                socket.on('message', (message) => {
                    console.log('Received message:', message);
                    callback(message);
                });
            },
            onTypingStarted: (socket: Socket, callback: (data: { senderId: number }) => void) => {
                socket.on('typing-started', (data) => {
                    console.log('Typing started:', data);
                    callback(data);
                });
            },
            onTypingStopped: (socket: Socket, callback: (data: { senderId: number }) => void) => {
                socket.on('typing-stopped', (data) => {
                    console.log('Typing stopped:', data);
                    callback(data);
                });
            },
            onChatHistoryResponse: (socket: Socket, callback: (response: any) => void) => {
                socket.on('chat-history-response', (response) => {
                    console.log('Received chat history:', response);
                    callback(response);
                });
            },
            onServerError: (socket: Socket, callback: (error: Error) => void) => {
                socket.on('server-error', (error) => {
                    console.error('Server error:', error);
                    callback(error);
                });
            },
            onConnectError: (socket: Socket, callback: (error: Error) => void) => {
                socket.on('connect_error', (error) => {
                    console.error('Connection error:', error);
                    callback(error);
                });
            },
            onChatUpdate: (socket: Socket, callback: (updatedRoom: any) => void) => {
                socket.on('chat-update', (updatedRoom) => {
                    console.log('Chat update:', updatedRoom);
                    callback(updatedRoom);
                });
            },
            onTermsConditionResponse: (socket: Socket, callback: (response: string) => void) => {
                socket.on('terms-condition-response', (response) => {
                    console.log('Terms condition response:', response);
                    callback(response);
                });
            },
            onLeaveChatResponse: (socket: Socket, callback: (response: any) => void) => {
                socket.on('leave-chat-response', (response) => {
                    console.log('Leave chat response:', response);
                    callback(response);
                });
            }
        }
    },

    // REST APIs
    getChatRooms: async (type: RoomType, page = 1, limit = 10, searchParams?: { name?: string; influencerType?: string }): Promise<ChatRoomListResponse> => {
        console.log('Fetching chat rooms:', { type, page, limit, searchParams });
        try {
            const queryParams = new URLSearchParams({
                type,
                page: page.toString(),
                limit: limit.toString(),
            });
            
            if (searchParams?.name) {
                queryParams.append('name', searchParams.name);
            }
            if (searchParams?.influencerType && searchParams.influencerType !== 'All') {
                queryParams.append('influencerType', searchParams.influencerType.toLowerCase());
            }
            
            const response = await api.get(`${API_ENDPOINTS.messages.users}?${queryParams.toString()}`);
            console.log('Chat rooms response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching chat rooms:', error);
            throw error;
        }
    },

    getRoomMessages: async (roomId: string, type: RoomType, page = 1, limit = 10): Promise<MessageListResponse> => {
        console.log('Fetching room messages:', { roomId, type, page, limit });
        try {
            const response = await api.get(`${API_ENDPOINTS.messages.rooms.messages(roomId)}?type=${type}&page=${page}&limit=${limit}`);
            console.log('Room messages response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching room messages:', error);
            throw error;
        }
    },

    getRoomDetail: async (roomId: string, type: RoomType): Promise<ChatRoomResponse> => {
        console.log('Fetching room detail:', { roomId, type });
        try {
            const response = await api.get(`${API_ENDPOINTS.messages.rooms.detail(roomId)}?type=${type}`);
            console.log('Room detail response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching room detail:', error);
            throw error;
        }
    },

    updateRoom: async (roomId: string, type: RoomType, status: string): Promise<ChatRoomResponse> => {
        const response = await api.patch(API_ENDPOINTS.messages.rooms.update(roomId), { type, status });
        return response.data;
    },

    deleteRoom: async (roomId: string, type: RoomType): Promise<DeleteResponse> => {
        const response = await api.delete(`${API_ENDPOINTS.messages.rooms.delete(roomId)}?type=${type}`);
        return response.data;
    },

    getMessage: async (roomId: string, messageId: string, type: RoomType): Promise<MessageResponse> => {
        const response = await api.get(`${API_ENDPOINTS.messages.message.detail(roomId, messageId)}?type=${type}`);
        return response.data;
    },

    updateMessage: async (roomId: string, messageId: string, content: string, type: RoomType): Promise<MessageResponse> => {
        const response = await api.patch(API_ENDPOINTS.messages.message.update(roomId, messageId), { type, content });
        return response.data;
    },

    deleteMessage: async (roomId: string, messageId: string, type: RoomType): Promise<DeleteResponse> => {
        const response = await api.delete(`${API_ENDPOINTS.messages.message.delete(roomId, messageId)}?type=${type}`);
        return response.data;
    }
}; 