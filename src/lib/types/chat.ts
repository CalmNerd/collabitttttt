import { User } from "./auth";

export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';
export type RoomStatus = 'PENDING' | 'ACCEPT' | 'REJECT';
export type RoomType = 'PRIVATE' | 'GROUP';

export interface Message {
    id: number;
    content: string;
    attachments: string[] | null;
    type: RoomType;
    senderId: number;
    receiverId: number;
    status: MessageStatus;
    roomId: string;
    roomStatus: RoomStatus;
    createdAt: string;
    updatedAt: string;
}

export interface ChatUserInfo {
    id: number;
    username: string;
    profilePicture: string | null;
}

export interface ChatRoom {
    id: number;
    roomId: string;
    type: RoomType;
    status: RoomStatus;
    updatedAt: string;
    sender: User;
    receiver: User;
    lastMessage?: {
        content: string;
        createdAt: string;
    };
    unreadMessageCount?: number;
}

export interface ChatRoomResponse {
    message: string;
    error: string;
    success: boolean;
    data: ChatRoom;
}

export interface ChatRoomListResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        data: ChatRoom[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            nextPage: number | null;
            previousPage: number | null;
        };
    };
}

export interface MessageListResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        data: Message[];
        termAndCondition: boolean;
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            nextPage: number | null;
            previousPage: number | null;
        };
    };
}

export interface MessageResponse {
    message: string;
    error: string;
    success: boolean;
    data: Message;
}

export interface DeleteResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        raw: any[];
        affected: number;
        message: string;
    };
}

export interface SocketMessage {
    receiverId: number;
    roomId?: string;
    content?: string;
    type: RoomType;
}

export interface SocketJoinMessage {
    receiverId: number;
    type: RoomType;
} 