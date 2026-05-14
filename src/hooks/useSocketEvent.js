// src/hooks/useSocketEvents.js
import { useEffect, useRef } from 'react';
import socket from '@/main';
import { useAuth } from '@/context/AuthContext';
import { useChatStore } from '@/store/useChatStore';
import { useQueryClient } from '@tanstack/react-query';

const useSocketEvents = () => {
  const { authUser, currentChat, groupMode, handleCurrentChat } = useAuth();
  const queryClient = useQueryClient();
  const typingTimeoutsRef = useRef(new Map());
  const currentChatRef = useRef(currentChat);
  const groupModeRef = useRef(groupMode);
  const handleCurrentChatRef = useRef(handleCurrentChat);
  const {
    getPrivateMessages,
    getGroupMessages,
    setOnlineUsers,
    addTypingUser,
    removeTypingUser,
    clearTypingUsers,
  } = useChatStore();

  useEffect(() => {
    currentChatRef.current = currentChat;
    groupModeRef.current = groupMode;
    handleCurrentChatRef.current = handleCurrentChat;
  }, [currentChat, groupMode, handleCurrentChat]);

  useEffect(() => {
    if (!authUser) return;
    const clearTypingTimeout = (userId) => {
      const id = String(userId);
      const timeout = typingTimeoutsRef.current.get(id);
      if (timeout) clearTimeout(timeout);
      typingTimeoutsRef.current.delete(id);
    };

    const removeTyping = (userId) => {
      clearTypingTimeout(userId);
      removeTypingUser(userId);
    };

    const scheduleTypingFallback = (userId) => {
      const id = String(userId);
      clearTypingTimeout(id);
      typingTimeoutsRef.current.set(
        id,
        setTimeout(() => removeTyping(id), 3500)
      );
    };

    if (!socket.connected) {
      socket.connect();
    }

    const handleConnect = () => {
      socket.emit('currentlyOnline', authUser._id);
    };

    handleConnect();
    socket.on('connect', handleConnect);

    const handleOnlineUsers = (data = []) => {
      const onlineUsers = data
        .map((user) => String(user?._id || user))
        .filter((userId) => userId !== String(authUser._id));
      queryClient.invalidateQueries(['users']);
      setOnlineUsers(onlineUsers);
    };

    const handleTyping = ({ from }) => {
      addTypingUser(from);
      scheduleTypingFallback(from);
    };

    const handleStopTyping = ({ from }) => {
      removeTyping(from);
    };

    const handleDisconnect = () => {
      typingTimeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
      typingTimeoutsRef.current.clear();
      clearTypingUsers();
    };

    socket.on('onlineUsers', handleOnlineUsers);
    socket.on('user-typing', handleTyping);
    socket.on('user-stopped-typing', handleStopTyping);
    socket.on('disconnect', handleDisconnect);

    // if (!authUser) {
    //    socket.emit('disconnect',authUser._id)
    // }


    const handleReceivedMessage = (data) => {
      getPrivateMessages(data);
      if (data?.peerId) {
        queryClient.setQueryData(['messages', String(data.peerId)], data?.history);
      }
      queryClient.setQueryData(['chats'], data?.chats);
    };

    const handleReceivedGroupMessage = (data) => {
      getGroupMessages(data);
      if (data?.groupId) {
        queryClient.setQueryData(['messages', String(data.groupId)], data?.history);
      }
      queryClient.setQueryData(['chats'], data?.chats);
    };

    const handleConversationChanged = (data) => {
      queryClient.invalidateQueries(['chats']);
      if (data.type === 'private' && data.peerId) {
        queryClient.invalidateQueries(['messages', data.peerId]);
      }
      if (data.type === 'group' && data.groupId) {
        queryClient.invalidateQueries(['messages', data.groupId]);
      }
    };

    const handleUserDisconnected = ({ loggedOutUserId, lastSeen }) => {
      removeTyping(loggedOutUserId);
      const activeChat = currentChatRef.current;
      if (!groupModeRef.current && String(activeChat?._id) === String(loggedOutUserId)) {
        handleCurrentChatRef.current({ ...activeChat, lastSeen });
      }
      queryClient.invalidateQueries(['users']);
      queryClient.invalidateQueries(['chats']);
    };

    socket.on('received-message', handleReceivedMessage);
    socket.on('received-group-message', handleReceivedGroupMessage);
    socket.on('conversation-changed', handleConversationChanged);
    socket.on('userDisconnected', handleUserDisconnected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('received-message', handleReceivedMessage);
      socket.off('received-group-message', handleReceivedGroupMessage);
      socket.off('onlineUsers', handleOnlineUsers);
      socket.off('user-typing', handleTyping);
      socket.off('user-stopped-typing', handleStopTyping);
      socket.off('conversation-changed', handleConversationChanged);
      socket.off('userDisconnected', handleUserDisconnected);
      socket.off('disconnect', handleDisconnect);
      handleDisconnect();
    };
  }, [authUser, queryClient, getPrivateMessages, getGroupMessages, setOnlineUsers, addTypingUser, removeTypingUser, clearTypingUsers]);
};

export default useSocketEvents;
