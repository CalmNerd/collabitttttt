import { useCallback, useEffect, useState, useRef } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { chatApi, createSocketConnection } from '@/lib/api/chat';
import { ChatRoom, RoomType } from '@/lib/types/chat';
import { Socket } from 'socket.io-client';

export const useChat = (currentCategory?: string) => {
    // Local state for socket management
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<Socket | null>(null);
    const reconnectAttempts = useRef(0);
    const maxReconnectAttempts = 3;
    const [roomsLoading, setRoomsLoading] = useState(false);
    const messageCounterRef = useRef<number>(0);
    const processedMessagesRef = useRef<Set<string>>(new Set());
    const currentCategoryRef = useRef<string | undefined>(currentCategory);

    // Update category ref when currentCategory changes
    useEffect(() => {
        currentCategoryRef.current = currentCategory;
    }, [currentCategory]);

    // Chat store state and actions
    const {
        rooms,
        currentRoom,
        messages,
        hasMoreMessages,
        currentPage,
        setRooms,
        setCurrentRoom,
        setMessages,
        setHasMoreMessages,
        setCurrentPage,
        addMessage,
        resetUnreadCount,
    } = useChatStore();

    // Generate a unique message identifier that doesn't rely on message.id
    const generateMessageId = (message: any) => {
        messageCounterRef.current += 1;
        return `${message.content}-${message.roomId}-${messageCounterRef.current}`;
    };

    // Socket connection management
    const connectSocket = useCallback((token: string) => {
        try {
            // If we already have a socket connection, don't create a new one
            if (socketRef.current?.connected) {
                console.log('Socket already connected, reusing existing connection');
                return;
            }

            console.log('Attempting to connect socket with token');
            const newSocket = createSocketConnection(token);
            socketRef.current = newSocket;
            
            newSocket.on('connect', () => {
                console.log('Socket connected in hook', { socketId: newSocket.id });
                setIsConnected(true);
                setError(null);
                reconnectAttempts.current = 0;
                // Reset message counter and processed messages on new connection
                messageCounterRef.current = 0;
                processedMessagesRef.current.clear();
            });

            newSocket.on('disconnect', (reason) => {
                console.log('Socket disconnected in hook', { reason });
                setIsConnected(false);
                
                // Handle disconnection due to active session or other server issues
                if (reason === 'io server disconnect') {
                    // Server disconnected us, don't try to reconnect
                    setError('Connection lost. You may have an active session in another window.');
                    if (socketRef.current) {
                        socketRef.current.disconnect();
                        socketRef.current = null;
                    }
                } else {
                    // For other disconnection reasons, set a generic error
                    setError(`Connection lost: ${reason}`);
                }
            });

            // Set up socket event listeners
            chatApi.socketEvents.listen.onMessage(newSocket, (message) => {
                console.log('Processing received message in hook:', message);
                
                // Generate a unique message identifier
                const messageId = generateMessageId(message);
                
                // Check if we've already processed this message
                if (processedMessagesRef.current.has(messageId)) {
                    console.log('Message already processed, ignoring:', messageId);
                    return;
                }
                
                // Mark message as processed
                processedMessagesRef.current.add(messageId);
                
                // Add message to messages list
                addMessage(message);

                // Request latest chat history to get updated order
                console.log('Requesting updated chat history after message with category:', currentCategoryRef.current);
                
                const requestData: any = { type: "PRIVATE", page: 1 };
                if (currentCategoryRef.current && currentCategoryRef.current !== 'All') {
                    requestData.influencerType = currentCategoryRef.current.toLowerCase();
                }
                
                chatApi.socketEvents.emit.requestChatHistory(newSocket, requestData);
            });

            chatApi.socketEvents.listen.onServerError(newSocket, (error) => {
                console.error('Server error in hook:', error);
                const errorMessage = error?.message || (typeof error === 'string' ? error : 'Unknown server error');
                setError(errorMessage);
                
                if (typeof errorMessage === 'string' && errorMessage.includes('active session')) {
                    // Handle active session error
                    if (socketRef.current) {
                        socketRef.current.disconnect();
                        socketRef.current = null;
                    }
                    setIsConnected(false);
                } else {
                    // For other errors, clear after 5 seconds
                    setTimeout(() => setError(null), 5000);
                }
            });

            chatApi.socketEvents.listen.onConnectError(newSocket, (error) => {
                console.error('Connection error in hook:', error);
                setError(`Connection error: ${error.message}`);
                setIsConnected(false);
                
                // Implement reconnection strategy
                if (reconnectAttempts.current < maxReconnectAttempts) {
                    reconnectAttempts.current++;
                    setTimeout(() => {
                        console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})`);
                        if (socketRef.current) {
                            socketRef.current.connect();
                        }
                    }, 2000 * reconnectAttempts.current); // Exponential backoff
                } else {
                    setError('Failed to connect after multiple attempts. Please refresh the page.');
                }
            });

            chatApi.socketEvents.listen.onChatHistoryResponse(newSocket, (response) => {
                console.log('Processing chat history response in hook:', response);
                if (!response || !response.data) return;
                
                const { data, meta } = response;
                const roomsData = Array.isArray(data) ? data : [];
                
                if (meta.page === 1) {
                    // For page 1, always set the rooms directly (this handles real-time updates and initial load)
                    console.log(`Setting page 1 with ${roomsData.length} rooms`);
                    setRooms(roomsData);
                } else {
                    // For subsequent pages (pagination), merge with existing rooms
                    setRooms((currentRooms: ChatRoom[]) => {
                        console.log(`Merging page ${meta.page}: existing ${currentRooms.length} + new ${roomsData.length} rooms`);
                        const mergedRooms = [...currentRooms, ...roomsData];
                        const uniqueRooms = mergedRooms.reduce((acc: ChatRoom[], room: ChatRoom) => {
                            if (!acc.find((r: ChatRoom) => r.roomId === room.roomId)) {
                                acc.push(room);
                            }
                            return acc;
                        }, [] as ChatRoom[]);
                        console.log(`Final merged count: ${uniqueRooms.length} rooms`);
                        return uniqueRooms;
                    });
                }
                
                setHasMoreMessages(meta.hasNextPage);
                setCurrentPage(meta.page);
                setRoomsLoading(false);
            });

            // Add chat-update event handler
            chatApi.socketEvents.listen.onChatUpdate(newSocket, (updatedRoom) => {
                console.log('Processing chat update in hook:', updatedRoom);
                if (!updatedRoom || !updatedRoom.roomId) return;

                // // Request latest chat history to get updated order
                // console.log('Requesting updated chat history after chat update');
                // chatApi.socketEvents.emit.requestChatHistory(newSocket, { 
                //     type: "PRIVATE",
                //     page: 1
                // });

                // Request latest chat history to get updated order
                console.log('Requesting updated chat history after chat update with category:', currentCategoryRef.current);
                
                const requestData: any = { type: "PRIVATE", page: 1 };
                if (currentCategoryRef.current && currentCategoryRef.current !== 'All') {
                    requestData.influencerType = currentCategoryRef.current.toLowerCase();
                }
                
                chatApi.socketEvents.emit.requestChatHistory(newSocket, requestData);
            });

            // Add global event listeners for terms-condition-response and leave-chat-response
            chatApi.socketEvents.listen.onTermsConditionResponse(newSocket, (response) => {
                if(!response) return;
                console.log('Terms condition response received globally:', response);
                // This will be handled by individual components if needed
            });

            chatApi.socketEvents.listen.onLeaveChatResponse(newSocket, (response) => {
                if(!response) return;
                console.log('Leave chat response received globally:', response);
                // This will be handled by individual components if needed
            });

            setSocket(newSocket);
        } catch (err) {
            console.error('Failed to connect socket:', err);
            setError('Failed to connect to chat server');
        }
    // }, [rooms, currentRoom, addMessage, setRooms, setCurrentRoom]);
    }, [addMessage, setRooms, setCurrentRoom]);

    // Cleanup socket on unmount
    useEffect(() => {
        return () => {
            if (socketRef.current) {
                console.log('Cleaning up socket connection');
                socketRef.current.disconnect();
                socketRef.current = null;
                setSocket(null);
                setIsConnected(false);
            }
        };
    }, []);

    // Chat room management
    const joinRoom = useCallback((receiverId: number, type: RoomType = 'PRIVATE') => {
        if (!socket || !isConnected) {
            console.warn('Cannot join room: Socket not connected', { receiverId, type });
            return;
        }
        console.log('Joining room:', { receiverId, type });
        chatApi.socketEvents.emit.joinPrivateChat(socket, { receiverId, type });
    }, [socket, isConnected]);

    const leaveRoom = useCallback((senderId: number, roomId: string, type: RoomType = 'PRIVATE') => {
        if (!socket || !isConnected) {
            console.warn('Cannot leave room: Socket not connected', { senderId, roomId, type });
            return;
        }
        console.log('Leaving room:', { senderId, roomId, type });
        chatApi.socketEvents.emit.leavePrivateChat(socket, { senderId, roomId, type });
        setCurrentRoom(null);
    }, [socket, isConnected, setCurrentRoom]);

    // Message management
    const sendMessage = useCallback((receiverId: number, roomId: string, content: string, type: RoomType = 'PRIVATE') => {
        if (!socket || !isConnected) {
            console.warn('Cannot send message: Socket not connected', { receiverId, roomId, content, type });
            return;
        }
        if (!content.trim()) {
            console.warn('Cannot send empty message');
            return;
        }
        console.log('Sending message:', { receiverId, roomId, content, type });
        chatApi.socketEvents.emit.sendMessage(socket, { receiverId, roomId, content, type });
    }, [socket, isConnected]);

    // Chat history management
    const fetchChatRooms = useCallback(async (type: RoomType = 'PRIVATE', page = 1, influencerType?: string, searchQuery?: string) => {
        if (!socket || !isConnected) {
            console.warn('Cannot fetch chat rooms: Socket not connected');
            return;
        }
        
        setRoomsLoading(true);
        console.log('Requesting chat history:', { type, page, influencerType, searchQuery });
        
        const requestData: any = { type, page };
        if (influencerType && influencerType !== 'All') {
            requestData.influencerType = influencerType.toLowerCase();
        }
        if (searchQuery && searchQuery.trim()) {
            requestData.name = searchQuery.trim();
        }
        
        chatApi.socketEvents.emit.requestChatHistory(socket, requestData);
    }, [socket, isConnected]);

    const fetchMessages = useCallback(async (roomId: string, type: RoomType = 'PRIVATE', page = 1) => {
        try {
            console.log('Fetching messages:', { roomId, type, page });
            const response = await chatApi.getRoomMessages(roomId, type, page);
            
            if (page === 1) {
                setMessages(response.data.data);
            } else {
                setMessages([...messages, ...response.data.data]);
            }
            
            setHasMoreMessages(response.data.meta.hasNextPage);
            setCurrentPage(page);
        } catch (err) {
            console.error('Error fetching messages:', err);
            setError('Failed to fetch messages');
        }
    }, [messages, setMessages, setHasMoreMessages, setCurrentPage]);

    // Room finding utility
    const findRoomByUserId = useCallback((userId: number): ChatRoom | null => {
        const room = rooms.find(room => 
            room.sender.id === userId || room.receiver.id === userId
        );
        console.log('Finding room by user ID:', { userId, found: !!room });
        return room || null;
    }, [rooms]);

    // Direct chat initiation
    const initiateDirectChat = useCallback(async (userId: number, type: RoomType = 'PRIVATE') => {
        if (!socket || !isConnected) {
            console.warn('Cannot initiate direct chat: Socket not connected', { userId, type });
            return;
        }
        
        console.log('Initiating direct chat:', { userId, type });

        // First check if room already exists
        const existingRoom = findRoomByUserId(userId);
        if (existingRoom) {
            console.log('Found existing room:', existingRoom);
            setCurrentRoom(existingRoom);
            joinRoom(userId, type);
            return existingRoom;
        }

        // If not, request specific room history using socket
        console.log('Requesting specific room history:', { userId, type });
        chatApi.socketEvents.emit.requestChatHistory(socket, { 
            type,
            page: 1,
            receiverId: userId
        });
        
        // Return null to indicate room needs to be created
        return null;
    }, [socket, isConnected, findRoomByUserId, setCurrentRoom, joinRoom]);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        // Socket state
        socket: socketRef.current,
        isConnected,
        error,
        connectSocket,
        clearError,
        
        // Room state
        rooms,
        currentRoom,
        roomsLoading,
        
        // Messages state
        messages,
        hasMoreMessages,
        currentPage,
        
        // Actions
        joinRoom,
        leaveRoom,
        sendMessage,
        fetchChatRooms,
        fetchMessages,
        findRoomByUserId,
        initiateDirectChat,
        resetUnreadCount,
        
        // State setters
        setCurrentRoom,
        setMessages,
    };
}; 