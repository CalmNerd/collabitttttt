"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Message, RoomType } from "@/lib/types/chat";
import { Socket } from "socket.io-client";
import axios from "axios";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "react-hot-toast";
import { chatApi } from "@/lib/api/chat";

interface UserChatProps {
  socket: Socket | null;
  selectedId: number;
  currentUserId: number | null;
}

const UserChat: React.FC<UserChatProps> = ({ socket, selectedId, currentUserId }) => {
  const { token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [partnerIsTyping, setPartnerIsTyping] = useState<boolean>(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const messageCounterRef = useRef<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState<boolean>(true);
  const [termAndCondition, setTermAndCondition] = useState<string>("");
  const savedScrollHeight = useRef<number>(0);
  const isLoadingOlderMessages = useRef<boolean>(false);
  const loadThreshold = useRef<number>(100);
  const [isAcceptingTerms, setIsAcceptingTerms] = useState<boolean>(false);
  const [acceptLoading, setAcceptLoading] = useState<boolean>(false);
  const [declineLoading, setDeclineLoading] = useState<boolean>(false);
  const [isTermsAccepted, setIsTermsAccepted] = useState<boolean>(false);
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState<boolean>(false);
  const [chatHistoryError, setChatHistoryError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<{
    sender: { id: number; username: string; profilePicture: string | null } | null;
    receiver: { id: number; username: string; profilePicture: string | null } | null;
  }>({ sender: null, receiver: null });

  const generateMessageKey = (msg: Message) => {
    messageCounterRef.current += 1;
    return `${msg.id}-${msg.senderId}-${msg.receiverId}-${messageCounterRef.current}-${msg.content.substring(0, 10)}`;
  };

  // Handle terms and conditions
  const handleTermsAccept = () => {
    if (!socket || !selectedId || !currentUserId) {
      toast.error('Unable to accept terms. Please try again.');
      return;
    }

    setIsAcceptingTerms(true);
    setAcceptLoading(true);
    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');
    
    chatApi.socketEvents.emit.termsCondition(socket, {
      senderId: currentUserId,
      roomId: roomId,
      termAndCondition: true,
      type: "PRIVATE" as RoomType
    });
  };

  const handleTermsDecline = () => {
    if (!socket || !selectedId || !currentUserId) {
      toast.error('Unable to decline terms. Please try again.');
      return;
    }

    setIsAcceptingTerms(true);
    setDeclineLoading(true);
    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');
    
    chatApi.socketEvents.emit.termsCondition(socket, {
      senderId: currentUserId,
      roomId: roomId,
      termAndCondition: false,
      type: "PRIVATE" as RoomType
    });
  };

  // Function to group consecutive messages by sender
  const groupMessagesBySender = (messages: Message[]) => {
    const groups: { messages: Message[], senderId: number, isFirstInGroup: boolean[], isLastInGroup: boolean[] }[] = [];

    messages.forEach((msg, index) => {
      const prevMsg = messages[index - 1];
      const nextMsg = messages[index + 1];

      if (!prevMsg || prevMsg.senderId !== msg.senderId) {
        // Start new group
        groups.push({
          messages: [msg],
          senderId: msg.senderId,
          isFirstInGroup: [true],
          isLastInGroup: [!nextMsg || nextMsg.senderId !== msg.senderId]
        });
      } else {
        // Add to existing group
        const currentGroup = groups[groups.length - 1];
        currentGroup.messages.push(msg);
        currentGroup.isFirstInGroup.push(false);
        currentGroup.isLastInGroup.push(!nextMsg || nextMsg.senderId !== msg.senderId);

        // Update previous message's isLastInGroup to false
        if (currentGroup.isLastInGroup.length > 1) {
          currentGroup.isLastInGroup[currentGroup.isLastInGroup.length - 2] = false;
        }
      }
    });

    return groups;
  };

  // Profile picture component with real images
  const ProfilePicture = ({ isSentByMe }: { isSentByMe: boolean }) => {
    const getProfileData = () => {
      if (isSentByMe) {
        // Find the profile data for current user
        if (profileData.sender?.id === currentUserId) {
          return profileData.sender;
        } else if (profileData.receiver?.id === currentUserId) {
          return profileData.receiver;
        }
      } else {
        // Find the profile data for the other user
        if (profileData.sender?.id !== currentUserId) {
          return profileData.sender;
        } else if (profileData.receiver?.id !== currentUserId) {
          return profileData.receiver;
        }
      }
      return null;
    };

    const userProfile = getProfileData();
    const profilePicture = userProfile?.profilePicture;
    const username = userProfile?.username || (isSentByMe ? 'Me' : 'User');
    const initials = username.substring(0, 2).toUpperCase();

    if (profilePicture) {
      return (
        <div className="relative w-8 h-8">
          <img 
            src={profilePicture} 
            alt={username}
            className="w-8 h-8 rounded-full object-cover border border-gray-200"
            onError={(e) => {
              // Fallback to initials if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = target.nextElementSibling as HTMLDivElement;
              if (fallback) {
                fallback.style.display = 'flex';
              }
            }}
          />
          <div 
            className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${isSentByMe ? 'bg-orange-500' : 'bg-blue-500'} absolute top-0 left-0 hidden`}
          >
            {initials}
          </div>
        </div>
      );
    }

    return (
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${isSentByMe ? 'bg-orange-500' : 'bg-blue-500'
        }`}>
        {initials}
      </div>
    );
  };

  const scrollToBottom = () => {
    if (shouldAutoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const restoreScrollPosition = () => {
    if (scrollContainerRef.current && isLoadingOlderMessages.current) {
      const container = scrollContainerRef.current;
      const newScrollHeight = container.scrollHeight;
      const heightDifference = newScrollHeight - savedScrollHeight.current;
      container.scrollTop = heightDifference;
      isLoadingOlderMessages.current = false;
    }
  };

  useEffect(() => {
    if (isLoadingOlderMessages.current) {
      const timer = setTimeout(restoreScrollPosition, 50);
      return () => clearTimeout(timer);
    } else {
      scrollToBottom();
    }
  }, [messages]);

  useEffect(() => {
    messageCounterRef.current = 0;
    setShouldAutoScroll(true);
    isLoadingOlderMessages.current = false;
    
    // Reset all states when switching chats
    console.log('Switching to new chat, resetting all states');
    setIsAcceptingTerms(false);
    setAcceptLoading(false);
    setDeclineLoading(false);
    setIsTermsAccepted(false);
    setTermAndCondition("");
    setIsLoadingChatHistory(false);
    setChatHistoryError(null);
    setMessages([]); //need to verify this
    setProfileData({ sender: null, receiver: null });
    console.log('Reset profile data for new chat');
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId || !currentUserId || !token) {
      console.warn('Missing required data for chat:', { selectedId, currentUserId, hasToken: !!token });
      return;
    }

    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');
    console.log('Initializing chat room:', { roomId, selectedId, currentUserId });

    const fetchMessages = async (page: number) => {
      setIsLoadingMessages(true);
      if (page === 1) {
        setIsLoadingChatHistory(true);
        setChatHistoryError(null);
      }
      
      try {
        console.log('Fetching messages for room:', { roomId, page });
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/messages/${roomId}?type=PRIVATE&page=${page}`,
          {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }
        );

        if (response.data.success) {
          console.log('Fetched messages:', response.data.data.data);
          const fetchedMessages = response.data.data.data.map((msg: any) => ({
            id: msg.id,
            content: msg.content,
            senderId: msg.sender.id,
            receiverId: msg.receiver.id,
            roomId: msg.roomId,
            createdAt: msg.createdAt,
            updatedAt: msg.updatedAt,
            status: msg.status,
            type: msg.type
          }));
          
          // Store sender and receiver profile data
          if (response.data.data.sender && response.data.data.receiver) {
            setProfileData({
              sender: {
                id: response.data.data.sender.id,
                username: response.data.data.sender.username,
                profilePicture: response.data.data.sender.profilePicture
              },
              receiver: {
                id: response.data.data.receiver.id,
                username: response.data.data.receiver.username,
                profilePicture: response.data.data.receiver.profilePicture
              }
            });
            console.log('Stored profile data:', {
              sender: response.data.data.sender,
              receiver: response.data.data.receiver
            });
          }
          
          const termAndCondition = response.data.data.termAndCondition;
          console.log('API termAndCondition response:', termAndCondition, 'type:', typeof termAndCondition);
          
          // Handle both boolean (from API) and string (from socket) responses
          if (termAndCondition === true || termAndCondition === 'accepted') {
            setIsTermsAccepted(true);
            setTermAndCondition('accepted');
            console.log('Terms accepted from API response');
          } else if (termAndCondition === 'rejected') {
            setIsTermsAccepted(false);
            setTermAndCondition('rejected');
            console.log('Terms rejected from API response');
          } else {
            // If undefined or null, show terms acceptance UI
            setIsTermsAccepted(false);
            setTermAndCondition('');
            console.log('Terms status unknown from API, showing acceptance UI');
          }
          
          console.log('Fetched messages:', { count: fetchedMessages.length, page });

          messageCounterRef.current = 0;
          if (page === 1) {
            setMessages(fetchedMessages.reverse());
            setShouldAutoScroll(true);
            isLoadingOlderMessages.current = false;
          } else {
            setShouldAutoScroll(false);
            isLoadingOlderMessages.current = true;
            if (scrollContainerRef.current) {
              savedScrollHeight.current = scrollContainerRef.current.scrollHeight;
            }
            setMessages(prev => [...fetchedMessages.reverse(), ...prev]);
          }

          setHasMore(response.data.data.meta.hasNextPage);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
        setHasMore(false);
        
        if (page === 1) {
          setChatHistoryError('Failed to load chat history. Please try again.');
        }
      } finally {
        setIsLoadingMessages(false);
        if (page === 1) {
          setIsLoadingChatHistory(false);
        }
      }
    };

    fetchMessages(1);
  }, [selectedId, currentUserId, token]);

  // Retry function for failed chat history loading
  const retryFetchMessages = () => {
    if (!selectedId || !currentUserId || !token) return;
    
    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');
    console.log('Retrying fetch messages for room:', { roomId });
    
    const fetchMessages = async (page: number) => {
      setIsLoadingMessages(true);
      if (page === 1) {
        setIsLoadingChatHistory(true);
        setChatHistoryError(null);
      }
      
      try {
        console.log('Fetching messages for room:', { roomId, page });
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/messages/${roomId}?type=PRIVATE&page=${page}`,
          {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }
        );

        if (response.data.success) {
          const fetchedMessages = response.data.data.data.map((msg: any) => ({
            id: msg.id,
            content: msg.content,
            senderId: msg.sender.id,
            receiverId: msg.receiver.id,
            roomId: msg.roomId,
            createdAt: msg.createdAt,
            updatedAt: msg.updatedAt,
            status: msg.status,
            type: msg.type
          }));
          
          // Store sender and receiver profile data
          if (response.data.data.sender && response.data.data.receiver) {
            setProfileData({
              sender: {
                id: response.data.data.sender.id,
                username: response.data.data.sender.username,
                profilePicture: response.data.data.sender.profilePicture
              },
              receiver: {
                id: response.data.data.receiver.id,
                username: response.data.data.receiver.username,
                profilePicture: response.data.data.receiver.profilePicture
              }
            });
            console.log('Stored profile data (retry):', {
              sender: response.data.data.sender,
              receiver: response.data.data.receiver
            });
          }
          
          const termAndCondition = response.data.data.termAndCondition;
          console.log('API termAndCondition response:', termAndCondition, 'type:', typeof termAndCondition);
          
          // Handle both boolean (from API) and string (from socket) responses
          if (termAndCondition === true || termAndCondition === 'accepted') {
            setIsTermsAccepted(true);
            setTermAndCondition('accepted');
            console.log('Terms accepted from API response');
          } else if (termAndCondition === false || termAndCondition === 'rejected') {
            setIsTermsAccepted(false);
            setTermAndCondition('rejected');
            console.log('Terms rejected from API response');
          } else {
            // If undefined or null, show terms acceptance UI
            setIsTermsAccepted(false);
            setTermAndCondition('');
            console.log('Terms status unknown from API, showing acceptance UI');
          }
          
          console.log('Fetched messages:', { count: fetchedMessages.length, page });

          messageCounterRef.current = 0;
          if (page === 1) {
            setMessages(fetchedMessages.reverse());
            setShouldAutoScroll(true);
            isLoadingOlderMessages.current = false;
          } else {
            setShouldAutoScroll(false);
            isLoadingOlderMessages.current = true;
            if (scrollContainerRef.current) {
              savedScrollHeight.current = scrollContainerRef.current.scrollHeight;
            }
            setMessages(prev => [...fetchedMessages.reverse(), ...prev]);
          }

          setHasMore(response.data.data.meta.hasNextPage);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
        setHasMore(false);
        
        if (page === 1) {
          setChatHistoryError('Failed to load chat history. Please try again.');
        }
      } finally {
        setIsLoadingMessages(false);
        if (page === 1) {
          setIsLoadingChatHistory(false);
        }
      }
    };

    fetchMessages(1);
  };

  useEffect(() => {
    if (!socket || !selectedId || !currentUserId) {
      console.warn('Missing required data for socket events:', { hasSocket: !!socket, selectedId, currentUserId });
      return;
    }

    const handleReceiveMessage = (message: Message) => {
      console.log('Received message:', message);

      if (message.senderId !== currentUserId && message.receiverId !== currentUserId) {
        console.log('Message not for current user, ignoring');
        return;
      }

      if (message.senderId === currentUserId) {
        const existingMessage = messages.find(m =>
          m.content === message.content &&
          m.senderId === message.senderId &&
          m.receiverId === message.receiverId &&
          Math.abs(new Date(m.createdAt).getTime() - Date.now()) < 1000
        );

        if (existingMessage) {
          console.log('Duplicate message from current user detected, ignoring');
          return;
        }
      }

      // Ensure message has proper timestamp for live messages
      const messageWithTimestamp = {
        ...message,
        createdAt: message.createdAt || new Date().toISOString(),
        updatedAt: message.updatedAt || new Date().toISOString(),
      };

      setShouldAutoScroll(true);
      isLoadingOlderMessages.current = false;
      setMessages(prev => [...prev, messageWithTimestamp]);
    };

    const handleTypingStart = (data: { senderId: number }) => {
      console.log('Typing started:', data);
      if (data.senderId !== currentUserId) {
        setPartnerIsTyping(true);
      }
    };

    const handleTypingStop = (data: { senderId: number }) => {
      console.log('Typing stopped:', data);
      if (data.senderId !== currentUserId) {
        setPartnerIsTyping(false);
      }
    };

    console.log('Setting up socket event listeners');
    socket.on('message', handleReceiveMessage);
    socket.on('typing-started', handleTypingStart);
    socket.on('typing-stopped', handleTypingStop);

    return () => {
      console.log('Cleaning up socket event listeners');
      socket.off('message', handleReceiveMessage);
      socket.off('typing-started', handleTypingStart);
      socket.off('typing-stopped', handleTypingStop);
    };
  }, [socket, selectedId, currentUserId, messages]);

  // Separate useEffect for terms condition response to avoid stale closures
  useEffect(() => {
    if (!socket || !selectedId || !currentUserId) return;

    const handleTermsConditionResponse = (response: string) => {
      console.log('Terms condition response received:', response);
      console.log('Response type:', typeof response);
      console.log('Is Terms Accepted before update:', isTermsAccepted);
      
      setIsAcceptingTerms(false);
      setAcceptLoading(false);
      setDeclineLoading(false);
      
      if (response === 'Term and Conditon Accepted') {
        console.log('Setting terms as accepted');
        setIsTermsAccepted(true);
        setTermAndCondition('accepted');
        toast.success('Terms and Conditions accepted successfully!');
      } else if (response === 'Term and Conditon Rejected') {
        console.log('Setting terms as rejected');
        setIsTermsAccepted(false);
        setTermAndCondition('rejected');
        toast.error('Terms and Conditions declined.');
      } else {
        console.log('Unknown response format:', response);
        toast.error(`Unknown response from server: ${response}`);
      }
      
      // Force a state update to ensure UI re-renders
      setTimeout(() => {
        console.log('Is Terms Accepted after update:', isTermsAccepted);
      }, 100);
    };

    console.log('Setting up terms condition listener');
    socket.on('terms-condition-response', handleTermsConditionResponse);

    return () => {
      console.log('Cleaning up terms condition listener');
      socket.off('terms-condition-response', handleTermsConditionResponse);
    };
  }, [socket, selectedId, currentUserId]);

  useEffect(() => {
    if (!socket || !selectedId || !currentUserId) return;

    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');

    if (input.length > 0 && !isTyping) {
      setIsTyping(true);
      socket.emit('typing', {
        receiverId: selectedId,
        type: "PRIVATE",
        roomId: roomId
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        socket.emit('stop-typing', {
          receiverId: selectedId,
          type: "PRIVATE",
          roomId: roomId
        });
      }
    }, 1000);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [input, socket, selectedId, isTyping, currentUserId]);

  const loadMoreMessages = async () => {
    if (!hasMore || isLoadingMessages || !socket || !selectedId || !currentUserId || !token) return;

    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');

    setIsLoadingMessages(true);
    isLoadingOlderMessages.current = true;

    if (scrollContainerRef.current) {
      savedScrollHeight.current = scrollContainerRef.current.scrollHeight;
    }

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/messages/${roomId}?type=PRIVATE&page=${currentPage + 1}`,
        {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        const fetchedMessages = response.data.data.data.map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          senderId: msg.sender.id,
          receiverId: msg.receiver.id,
          roomId: msg.roomId,
          createdAt: msg.createdAt,
          updatedAt: msg.updatedAt,
          status: msg.status,
          type: msg.type
        }));

        setShouldAutoScroll(false);
        setMessages(prev => [...fetchedMessages.reverse(), ...prev]);
        setHasMore(response.data.data.meta.hasNextPage);
        setCurrentPage(prev => prev + 1);
      }
    } catch {
      setHasMore(false);
      isLoadingOlderMessages.current = false;
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleCustomScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 10;
    const isNearTop = container.scrollTop <= loadThreshold.current;

    if (isAtBottom && !isLoadingOlderMessages.current) {
      setShouldAutoScroll(true);
    } else if (!isLoadingOlderMessages.current) {
      setShouldAutoScroll(false);
    }

    if (isNearTop && hasMore && !isLoadingMessages && !isLoadingOlderMessages.current && container.scrollTop > 0) {
      loadMoreMessages();
    }
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket || !selectedId || !currentUserId || !isTermsAccepted) {
      console.warn('Cannot send message:', {
        hasInput: !!input.trim(),
        hasSocket: !!socket,
        selectedId,
        currentUserId,
        isTermsAccepted
      });
      
      if (!isTermsAccepted) {
        toast.error('Please accept the Terms and Conditions to send messages.');
      }
      return;
    }

    const roomId = [currentUserId, selectedId].sort((a,b)=>a-b).join('-');
    const messageContent = input.trim();
    console.log('Sending message:', { roomId, messageContent, selectedId });

    const messageData = {
      content: messageContent,
      receiverId: selectedId,
      type: "PRIVATE",
      roomId: roomId,
    };

    const tempMessage: Message = {
      id: Date.now(),
      content: messageContent,
      senderId: currentUserId,
      receiverId: selectedId,
      roomId: roomId,
      type: "PRIVATE",
      status: "SENT",
      attachments: null,
      roomStatus: "ACCEPT",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setShouldAutoScroll(true);
    isLoadingOlderMessages.current = false;
    setMessages(prev => [...prev, tempMessage]);

    socket.emit('new-message', messageData);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e as any);
    }
  };

  // Group messages for rendering
  const messageGroups = groupMessagesBySender(messages);

  console.log('Term and condition:', termAndCondition);
  console.log('Is Terms Accepted:', isTermsAccepted);
  console.log('Current states - termAndCondition:', termAndCondition, 'isTermsAccepted:', isTermsAccepted, 'isAcceptingTerms:', isAcceptingTerms, 'isLoadingChatHistory:', isLoadingChatHistory, 'chatHistoryError:', chatHistoryError);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col h-full overflow-hidden">
        {isLoadingChatHistory ? (
          <div className="flex h-[calc(100vh-210px)] flex-col items-center justify-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#F37321]"></div>
            <div className="text-sm text-gray-600">Loading chat history...</div>
          </div>
        ) : chatHistoryError ? (
          <div className="flex h-[calc(100vh-210px)] flex-col items-center justify-center gap-4">
            <div className="text-center">
              <div className="text-red-500 mb-2">⚠️</div>
              <div className="text-sm text-red-600 mb-4">{chatHistoryError}</div>
              <button 
                onClick={retryFetchMessages}
                className="bg-[#F37321] text-white px-4 py-2 hover:bg-[#e65a0d] transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (!termAndCondition || termAndCondition === '') ? (
          <div className="flex h-[calc(100vh-210px)] overflow-y-auto flex-col items-center justify-center px-4">
            <div className="bg-white border border-gray-300 rounded-md p-4 max-w-sm w-full shadow-lg">
              <div className="text-center mb-3">
                <h4 className="text-lg font-semibold text-gray-800">Terms & Conditions</h4>
              </div>
              
              <div className="text-xs text-gray-600 mb-4 max-h-20 overflow-y-auto space-y-1">
                <p>• All payments must be made only through this app.</p>
                <p>• Do not pay outside the platform under any circumstance.</p>
                <p>• We are not responsible for any external transactions.</p>
                <p>• Violations may lead to account suspension.</p>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={handleTermsAccept}
                  disabled={isAcceptingTerms}
                  className="flex-1 cursor-pointer bg-[#F37321] text-white text-sm py-2 px-3 rounded hover:bg-[#e65a0d] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                >
                  {acceptLoading && <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>}
                  {acceptLoading ? 'Accepting...' : 'Accept'}
                </button>
                <button 
                  onClick={handleTermsDecline}
                  disabled={isAcceptingTerms}
                  className="flex-1 cursor-pointer bg-gray-200 text-gray-700 text-sm py-2 px-3 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                >
                  {declineLoading && <div className="animate-spin rounded-full h-3 w-3 border border-gray-700 border-t-transparent"></div>}
                  {declineLoading ? 'Declining...' : 'Decline'}
                </button>
              </div>
            </div>
          </div>
        ) : termAndCondition === 'rejected' ? (
          <div className="flex h-[calc(100vh-210px)] w-full flex-col items-center justify-center px-4">
            <div className="bg-white border border-red-300 rounded-md p-4 max-w-sm w-full shadow-lg">
              <div className="text-center mb-3">
                <h4 className="text-lg font-semibold text-red-600">Terms Declined</h4>
              </div>
              
              <div className="text-xs text-gray-600 mb-4 text-center">
                You have declined the Terms and Conditions. Chat functionality is disabled.
              </div>
              
              <div className="flex justify-center">
                <button 
                  onClick={handleTermsAccept}
                  disabled={isAcceptingTerms}
                  className="bg-[#F37321] cursor-pointer text-white text-sm py-2 px-4 rounded hover:bg-[#e65a0d] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                >
                  {acceptLoading && <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>}
                  {acceptLoading ? 'Accepting...' : 'Accept Terms'}
                </button>
              </div>
            </div>
          </div>
        ) :        
        <div
          ref={scrollContainerRef}
          className="h-[calc(100vh-210px)] overflow-y-auto p-3 mb-4 bg-white"
          id="scrollableChat"
          onScroll={handleCustomScroll}
        >
          {isLoadingMessages && (
            <div className="flex justify-center items-center h-12 py-2">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-900"></div>
              <span className="ml-2 text-sm text-gray-600">Loading older messages...</span>
            </div>
          )}

          <div className="flex flex-col space-y-24">
            {messageGroups.map((group, groupIndex) => {
              const isSentByMe = group.senderId === currentUserId;

              return (
                <div key={`group-${groupIndex}`} className="flex flex-col space-y-3">
                  {group.messages.map((msg, msgIndex) => {
                    const messageKey = generateMessageKey(msg);
                    const isFirstInGroup = group.isFirstInGroup[msgIndex];
                    const isLastInGroup = group.isLastInGroup[msgIndex];

                    return (
                      <div
                        key={messageKey}
                        className={`flex items-start gap-3 ${isSentByMe ? "justify-end" : "justify-start"}`}
                      >
                        {/* Profile picture - only show for first message in group and only for other user */}
                        {!isSentByMe && isFirstInGroup && (
                          <div className="flex-shrink-0 mb-1">
                            <ProfilePicture isSentByMe={isSentByMe} />
                          </div>
                        )}

                        {/* Spacer for other user's subsequent messages */}
                        {!isSentByMe && !isFirstInGroup && (
                          <div className="w-8 flex-shrink-0" />
                        )}

                        <div className="flex flex-col max-w-[80%] md:max-w-[70%]">
                          <div
                            className={`${isSentByMe
                                ? "bg-[#FFECCE] text-right border-[#2C3E42] border-l-2 border-b-2"
                                : "bg-[#B9F5F5] text-left border-[#2C3E42] border-l-2 border-b-2"
                              } px-7 py-4 text-gray-700  rounded-[2px] break-words text-sm shadow-sm ${isFirstInGroup
                                ? isSentByMe
                                  ? ""
                                  : ""
                                : isLastInGroup
                                  ? isSentByMe
                                    ? ""
                                    : ""
                                  : isSentByMe
                                    ? ""
                                    : ""
                              }`}
                          >
                            {msg.content}
                          </div>

                          {/* Timestamp - only show for last message in group */}
                          {isLastInGroup && msg.createdAt && (
                            <div className={`text-xs text-gray-500 mt-4 ${isSentByMe ? "text-right" : "text-left"}`}>
                              {new Intl.DateTimeFormat('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                              }).format(new Date(msg.createdAt))}
                            </div>
                          )}
                        </div>

                        {/* Profile picture for sent messages - only show for first message in group */}
                        {isSentByMe && isFirstInGroup && (
                          <div className="flex-shrink-0 mb-1">
                            <ProfilePicture isSentByMe={isSentByMe} />
                          </div>
                        )}

                        {/* Spacer for current user's subsequent messages */}
                        {isSentByMe && !isFirstInGroup && (
                          <div className="w-8 flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {partnerIsTyping && (
              <div className="flex justify-start items-end gap-2">
                <div className="flex-shrink-0 mb-1">
                  <ProfilePicture isSentByMe={false} />
                </div>
                <div className="bg-gray-200 px-3 py-2 text-gray-500 text-sm rounded-r-lg rounded-tl-lg rounded-bl-sm">
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
        }

        {/* Debug info - remove this later */}
        {/* {!isLoadingChatHistory && !chatHistoryError && (
          <div className="mx-4 mb-2 text-xs text-gray-500 bg-gray-100 p-2 rounded">
            Debug: termAndCondition="{termAndCondition}" | isTermsAccepted={isTermsAccepted.toString()} | isAcceptingTerms={isAcceptingTerms.toString()} | isLoadingChatHistory={isLoadingChatHistory.toString()} | chatHistoryError={chatHistoryError ? `"${chatHistoryError}"` : 'null'}
          </div>
        )} */}
        
        {!isLoadingChatHistory && !chatHistoryError && (
          <form className="flex flex-row items-center mx-4 border-2 border-gray-500 bg-white" onSubmit={sendMessage}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!isTermsAccepted}
              className="flex-1 p-3 focus:outline-none text-base md:text-lg rounded-l-md disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder={isTermsAccepted ? "Type a message" : "Accept terms to enable messaging"}
            />
            <button
              type="submit"
              disabled={!isTermsAccepted}
              className="h-full w-10 flex justify-center items-center text-xl cursor-pointer text-gray-700 hover:text-orange-500 transition-colors duration-150 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <Send className="w-6 h-6" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default UserChat;