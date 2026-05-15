import React, { useEffect, useState } from "react";
import { Search, Settings, MessageCirclePlus } from "lucide-react";
import { useGetChats, useMarkAsRead } from "@/api/messageMutation.js";
import { useGetAllUsers } from "@/api/authMutation.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { useChatStore } from "@/store/useChatStore.js";
import { useGetGroups, useMarkGroupAsRead } from "@/api/groupMutation.js";
import { attachmentLabel } from "@/utils/media";
import { LoadingState } from "@/components/feedback/AppLoader";

const ConversationList = ({
  currentUser,
  showChat,
  onlineUsers,
}) => {
  const [currentSelected, setCurrentSelected] = useState(undefined);
   const [searchTerm, setSearchTerm] = useState('');
  const [currentChats, setCurrentChats] = useState([])
const [dots, setDots] = useState("");
const {typingUsers, chats:allChats, clearUnreadCount} = useChatStore();


   const {data:chats, isPending:isLoading} = useGetChats()
   const {mutateAsync:markAsRead}=useMarkAsRead()
   const {mutateAsync:markGroupMessageAsRead}=useMarkGroupAsRead()
     const {data} = useGetGroups()
    const {data:users} = useGetAllUsers()
    const {handleCurrentChat,handleGroupMode,currentChat, groupMode,renderStatusIcon,getMessageStatus} = useAuth()
  
  const getGroupId = (chat) => {
    const groupRef = chat?.group || chat?.groupId || chat?.lastMessage?.group;
    if (typeof groupRef === "object") return groupRef?._id;
    return groupRef;
  };

  const getGroupFromChat = (chat, groupId) => {
    const groupRef = chat?.group || chat?.lastMessage?.group;
    if (typeof groupRef === "object") return groupRef;
    return {
      ...chat,
      _id: groupId,
    };
  };

  const getKnownGroup = (chat, groupId) => {
    return data?.groups?.find((group) => group._id === groupId)
      || data?.groups?.find((group) => group.name === chat?.name);
  };



   useEffect(() => {
    setCurrentChats(chats)

     return () => {
       if (!groupMode&&currentChat) {
        markAsRead({from:currentChat?._id})
        clearUnreadCount({ type: "private", id: currentChat?._id })
       }
       if (groupMode&&currentChat) {
        markGroupMessageAsRead({groupId:currentChat?._id})
        clearUnreadCount({ type: "group", id: currentChat?._id })
       }
     }
   }, [chats])


   useEffect(() => {
 if (allChats?.length>0) {
  setCurrentChats(allChats)
 }
   }, [allChats])
   
   

  const changeCurrentChat = (chat) => {
    const isPrivate = chat.type === "private";
    const fallbackGroup = isPrivate ? null : getKnownGroup(chat);
    const selectedId = isPrivate ? chat.otherUser?._id : (getGroupId(chat) || fallbackGroup?._id);

    if (!selectedId) return;

    setCurrentSelected(chat._id);
    if (isPrivate) {
      if (currentUser._id !== selectedId) {
        markAsRead({from:selectedId})
        clearUnreadCount({ type: "private", id: selectedId })
      }
      const foundUser = users?.data?.find(user=>user._id===selectedId)
      handleCurrentChat(foundUser || chat.otherUser);
      handleGroupMode(false);
    }else{
      const foundGroup = fallbackGroup || getKnownGroup(chat, selectedId)
      const groupId = foundGroup?._id || selectedId;
      markGroupMessageAsRead({groupId})
      clearUnreadCount({ type: "group", id: groupId })
      handleCurrentChat(foundGroup || getGroupFromChat(chat, groupId))
      handleGroupMode(true);
    }
    showChat?.();
  };


  const time = (createdAt) => {
    if (createdAt) {
      const dateObj = new Date(createdAt);
      const hours = dateObj.getHours();
      const minutes = dateObj.getMinutes();

      const date = new Date();
      date.setHours(hours);
      date.setMinutes(minutes);

      const timeIn12Hrs = date.toLocaleString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      return timeIn12Hrs;
    }
  };


  const filteredChats = currentChats?.filter(chat =>
    chat?.otherUser?.userName?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    chat?.name?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    chat?.otherUser?.firstName?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    chat?.otherUser?.lastName?.toLowerCase().includes(searchTerm?.toLowerCase())
  );



  // useEffect(() => {
  //   const handleTyping = ({ from }) => {
  //     console.log(`${from} is typing...`);
  //     setTypingUsers((prev) => {
  //       if (!prev.includes(from)) {
  //         return [...prev, from];
  //       }
  //       return prev;
  //     });
      
  //   };
  
  //   const handleStopTyping = ({ from }) => {
  //     setTypingUsers((prev) => prev.filter((id) => id !== from));
  //   };
  
  //   socket.on("user-typing", handleTyping);
  //   socket.on("user-stopped-typing", handleStopTyping);
  
  //   return () => {
  //     socket.off("user-typing", handleTyping);
  //     socket.off("user-stopped-typing", handleStopTyping);
  //   };
  // }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 400);
  
    return () => clearInterval(interval);
  }, []);


//   const message=useCallback((id)=>{
// const reccent=messages?.find(msg=>msg._id==id)
// console.log("reccentMessage:", messages);

// return reccent;
//   },[messages])
  
  

  return (
    <div className="h-full">
      <div className="p-4 md:p-5 border-b chat-header">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-50 tracking-tight">Chats</h1>
            <p className="text-xs text-slate-400 mt-0.5">Conversations, groups, and live presence</p>
          </div>
          <button className="icon-button h-10 w-10" aria-label="Open chat settings">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        
        {/* Search */}
        <div className="!relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search chats"
            value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full chat-control rounded-lg py-2.5 !pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/70 transition-all"
          />
        </div>
      </div>
      {isLoading ? (
        <LoadingState title="Loading chats" description="Syncing your latest conversations." minHeight="min-h-64" />
      ) : (
        <div className="space-y-2 overflow-y-auto h-[70vh] md:h-[calc(100vh-9.5rem)] px-3 md:px-4 py-4">
        {filteredChats?.length === 0 ? (
          <div className="text-center px-6 py-14 text-slate-300">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-200">
              <MessageCirclePlus size={22} />
            </div>
            <h5 className="font-semibold text-slate-100">No conversations yet</h5>
            <p className="mt-1 text-sm text-slate-400">Start with a contact or create a group.</p>
          </div>
        ) : (
          filteredChats?.map((chat) => {
            const isPrivate = chat.type === "private";
            // const isGroup = chat.type === "group";
            const displayName = isPrivate ? chat.otherUser?.userName : chat?.name;
            const displayImage = isPrivate ? chat.otherUser?.profileImage : chat?.profileImage;
            const isOnline = isPrivate && onlineUsers.includes(chat.otherUser._id);
            const isTyping = isPrivate && typingUsers.includes(String(chat.otherUser._id));
            const displayText = isTyping ? `Typing${dots}` : attachmentLabel(chat?.lastMessage);
            const displayId = isPrivate ? chat.otherUser._id : getGroupId(chat);
            const isSelected = currentSelected === chat._id || currentChat?._id === displayId;
            

            return (
              <button
                type="button"
                className={`w-full cursor-pointer flex items-center gap-4 p-3 rounded-lg text-left
                  transition-all duration-200 ease-in-out border
                  ${isSelected
                    ? "bg-cyan-400/10 border-cyan-300/30"
                    : "bg-slate-900/40 border-transparent hover:bg-slate-700/30 hover:border-slate-500/20"}`}
                key={chat._id}
                onClick={() => changeCurrentChat(chat)}
              >
                <div className="flex justify-between w-full min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-full relative flex-shrink-0">
                      <img
                        src={displayImage}
                        alt="picture"
                        className="w-full h-full object-cover object-top rounded-full ring-1 ring-white/10"
                      />
                      {isPrivate && (
                        <div className={`${isOnline ? 'bg-emerald-400' : 'bg-slate-500'} status-dot absolute bottom-0 right-0`} />
                      )}
                    </div>
                    <div className="username text-slate-100 min-w-0">
                      <h4 className="font-semibold tracking-tight truncate">{displayName}</h4>
                      <div className={`text-sm truncate ${isTyping ? "text-cyan-300" : "text-slate-400"}`}>{displayText?.length > 42 
  ? displayText.substring(0, 42) + '...' 
  : displayText}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0 pl-2">
                    <p className="text-slate-400 text-xs">{time(chat.lastMessage?.createdAt)}</p>
                    {chat.unreadCount > 0 ? (
                      <div className="min-w-5 h-5 px-1 bg-cyan-400 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">{chat.unreadCount}</span>
                      </div>
                    ): (
                      isPrivate &&
                      chat?.lastMessage?.sender?._id === currentUser?._id && !isTyping && (
                        <div className="text-xs text-white/70">
                          {renderStatusIcon(getMessageStatus(chat?.lastMessage,chat?.otherUser._id))}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
      
      )}
    </div>
  );
};

export default ConversationList;
