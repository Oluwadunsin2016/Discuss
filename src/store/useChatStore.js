

import { create } from 'zustand';

export const useChatStore = create((set) => ({
  privateMessages: [], // { userId: [messages] }
  privateMessagesPeerId: null,
  groupMessages: [], // { groupId: [messages] }
  groupMessagesGroupId: null,
  chats: [],
  onlineUsers:[],
  typingUsers: [],

  getPrivateMessages: async (data) => {
    set(() => ({
      privateMessages: data?.history,
      privateMessagesPeerId: data?.peerId ? String(data.peerId) : null,
      chats: data?.chats,
    }));
  },

  getGroupMessages: async (data) => {
      set(() => ({
        groupMessages: data?.history,
        groupMessagesGroupId: data?.groupId ? String(data.groupId) : null,
        chats: data?.chats,
      }));
  },

  setOnlineUsers: (users) => {
    set({ onlineUsers: (users || []).map((user) => String(user?._id || user)) });
  },


  addTypingUser: (id) =>
    set((state) => {
      const stringId = String(id);
      return {
        typingUsers: state.typingUsers.includes(stringId)
          ? state.typingUsers
          : [...state.typingUsers, stringId],
      };
    }),
removeTypingUser: (id) =>
  set((state) => ({
    typingUsers: state.typingUsers.filter((userId) => userId !== String(id)),
  })),
  clearTypingUsers: () => set({ typingUsers: [] }),
}));
