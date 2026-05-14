
import React, { useEffect, useMemo, useRef, useState } from "react";
import ContactList from "@/features/chat/components/ContactList";
import EmptyChatState from "@/features/chat/components/EmptyChatState";
import DirectMessageList from "@/features/chat/components/DirectMessageList";
import DirectMessageComposer from "@/features/chat/components/DirectMessageComposer";
import AppNavigation from "@/components/layout/AppNavigation";
import ConversationList from "@/features/chat/components/ConversationList";
import GroupList from "@/features/groups/components/GroupList";
import GroupMembersPanel from "@/features/groups/components/GroupMembersPanel";
import AddGroupMemberPanel from "@/features/groups/components/AddGroupMemberPanel";
import GroupInfoPanel from "@/features/groups/components/GroupInfoPanel";
import GroupMessageList from "@/features/groups/components/GroupMessageList";
import GroupMessageComposer from "@/features/groups/components/GroupMessageComposer";
import MemberProfilePanel from "@/features/chat/components/MemberProfilePanel";
import ProfilePanel from "@/features/profile/components/ProfilePanel";
import LastSeen from "@/features/chat/components/LastSeen";
import { CircleArrowLeft, Info, MoreVertical, Phone, Search, UserPlus, UsersRound, Video, X } from "lucide-react";
import { useChatStore } from "@/store/useChatStore";
import { useAuth } from "@/context/AuthContext";
import { useGetMembers } from "@/api/groupMutation";

const Chat = () => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [currentPosition, setCurrentPosition] = useState("Chats");
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentMember, setCurrentMember] = useState(null);
  const [dots, setDots] = useState("");
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [rightSidebarContent, setRightSidebarContent] = useState(null);
  const [backTo, setBackTo] = useState(null);
  const [current, setCurrent] = useState(0);
  const [showDrawer, setShowDrawer] = useState(false)
  const [replyToMessage, setReplyToMessage] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);

  const dropdownRef = useRef(null);


 const {onlineUsers, typingUsers} = useChatStore();
 const { authUser:currentUser, currentChat, groupMode,handleCurrentChat,handleGroupMode} = useAuth();

    const {data:data} = useGetMembers(groupMode?currentChat?._id:null)
 
   
    
 
      const availableMembers= useMemo(() => {
        return data?.members
      },[data]);

 useEffect(() => {
 if (currentChat) {
  setCurrent(1);
 }
 }, [])

 useEffect(() => {
  setReplyToMessage(null);
  setEditingMessage(null);
 }, [currentChat?._id, groupMode]);

 const beginReply = (message) => {
  setEditingMessage(null);
  setReplyToMessage(message);
 };

 const beginEdit = (message) => {
  setReplyToMessage(null);
  setEditingMessage(message);
 };
 
  

  const open = () => {
    document.querySelector(".proCover").classList.remove("d-none");
  };

  const changeGroupFunction = (name) => {
    toggleRightSidebar(name);
    setBackTo(name)
    setShowDropdown(false);
  };


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mobile navigation functions
  const showChatWindow = () => {
    setCurrent(1);
  };

  const showLeftSidebar = () => {
    setCurrent(0);
    setTimeout(() => {
      handleGroupMode(false)
      handleCurrentChat(null)
    }, 1000);
  };

  const showRightSidebarMobile = (content) => {
    setRightSidebarContent(content);
    setShowDrawer(true);
  };

  const closeRightSidebarMobile = () => {
    setShowDrawer(false);
  };

  const toggleRightSidebar = (content = null) => {
    if (content) {
      setRightSidebarContent(content);
    }
    setShowRightSidebar(true);
  };

  const closeRightSidebar = () => {
    setShowRightSidebar(false);
  };

  const handleViewDetails= (user) => {
    setCurrentMember(user);
    toggleRightSidebar("User Information");
    showRightSidebarMobile("User Information");
  }

    useEffect(() => {
      const interval = setInterval(() => {
        setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
      }, 400);
    
      return () => clearInterval(interval);
    }, []);
  

	 const noOfOnlineMembers=useMemo(()=>{
	  const nos =  availableMembers?.filter((info)=>
      String(info?.member?._id) === String(currentUser?._id) || onlineUsers.includes(String(info?.member?._id))
    )
	  return nos?.length
	  },[availableMembers,onlineUsers,currentUser?._id])

	const openPrivateChatFromGroup = (member) => {
	  if (!member?._id || member._id === currentUser?._id) return;
	  setReplyToMessage(null);
	  setEditingMessage(null);
	  handleGroupMode(false);
	  handleCurrentChat(member);
	  setCurrent(1);
	  setShowRightSidebar(false);
	  setShowDrawer(false);
	};

	  return (
    <>
      <div className="h-screen flex chat-app-shell text-slate-100 overflow-hidden">
         {/* Mobile View */}
        <div
        className="relative md:hidden w-full min-h-screen overflow-hidden"
      >
          <div
              className={`absolute top-0 left-0 w-full h-[100dvh] transition-transform duration-500 ease-in-out ${
                current === 0
                  ? 'translate-x-0'
                  : current > 0
                  ? '-translate-x-full'
                  : 'translate-x-full'
              }`}
          >
          <div className="h-[100dvh] max-h-[100dvh] flex flex-col">
            <div className="py-2 flex-1 chat-panel overflow-y-auto">
              {currentPosition === "Chats" && (
                <ConversationList
                  currentUser={currentUser}
                  showChat={showChatWindow}
                  onlineUsers={onlineUsers}
                />
              )}
              {currentPosition === "Contacts" && (
                <ContactList
                  showChat={showChatWindow}
                  onlineUsers={onlineUsers}
                />
              )}
              {currentPosition === "Groups" && (
                <GroupList
                  showChat={showChatWindow}
                />
              )}
              {currentPosition === "Add Member" && (
                <AddGroupMemberPanel
                  currentGroup={currentChat}
                  onlineUsers={onlineUsers}
                />
              )}
              {currentPosition === "Profile" && (
                <ProfilePanel
                  isCompleted={isCompleted}
                  setIsCompleted={setIsCompleted}
                />
              )}
            </div>
    <AppNavigation
      currentPosition={currentPosition}
      setCurrentPosition={setCurrentPosition}
    />
          </div>
          </div>
          <div
            className={`absolute top-0 left-0 w-full h-[100dvh]  transition-transform duration-500 ease-in-out ${
              1 === current
                ? "translate-x-0"
                : 1 > current
                ? "translate-x-full"
                : "-translate-x-full"
            }`}
          >
             {!currentChat ? (
            <EmptyChatState currentUser={currentUser} />
          ) : groupMode ? (
                <div className="flex flex-col h-[100dvh] max-h-[100dvh]">
                  <div className="relative z-[1600] p-2 md:p-4 border-b chat-header">
                    <div className="flex items-center">
                      <button className="mr-3 icon-button h-9 w-9" onClick={showLeftSidebar} aria-label="Back to chats">
                        <CircleArrowLeft size={20} />
                      </button>
                      <div className="flex items-center justify-between gap-3 flex-1 w-full">
                        <div onClick={() => showRightSidebarMobile("Group Information")} className="flex items-center gap-3">
                          <div className="relative">
                            <img 
                              src={currentChat?.profileImage} 
                              alt="Profile"
                              className="w-10 h-10 md:w-12 md:h-12 cursor-pointer rounded-full object-cover border-2 border-gray-600"
                            />
                          </div>
                          <div>
                            <h2 className="text-white font-semibold  md:text-lg line-clamp-1">
                              {currentChat?.userName || currentChat?.name}
                            </h2>
                          {noOfOnlineMembers>0 && <p className="text-xs md:text-sm text-white/70">
                           {noOfOnlineMembers} {noOfOnlineMembers > 1 ? "Members Online" : "Member Online"}
                            </p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0 relative">
                          <Phone className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <Video className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <div className="relative" ref={dropdownRef}>
                            <MoreVertical 
                              onClick={() => setShowDropdown(!showDropdown)} 
                              className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" 
                            />
                            <div 
                              className={`absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/95 p-2 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur z-[2600]
                                transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] 
                                ${showDropdown 
                                  ? 'opacity-100 translate-y-0 visible' 
                                  : 'opacity-0 -translate-y-4 invisible'}`}
                            >
                              <ul className="space-y-1">
                                {currentChat?.admin?._id == currentUser?._id && (
                                  <li
                                    onClick={() => showRightSidebarMobile("Add Member")}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                  >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-200"><UserPlus size={17} /></span>
                                    <span>Add member</span>
                                  </li>
                                )}
                                <li
                                  onClick={() => showRightSidebarMobile("Group Members")}
                                  className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                >
                                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-200"><UsersRound size={17} /></span>
                                  <span>Group members</span>
                                </li>
                                <li
                                  onClick={() => showRightSidebarMobile("Group Information")}
                                  className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                >
                                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/10 text-amber-200"><Info size={17} /></span>
                                  <span>Group information</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden chat-surface">
	                    <GroupMessageList
	                      currentGroup={currentChat}
	                      onReply={beginReply}
	                      onEdit={beginEdit}
	                      onMessageSender={openPrivateChatFromGroup}
	                    />
                  </div>
                  <GroupMessageComposer
                    currentGroup={currentChat}
                    replyTo={replyToMessage}
                    editingMessage={editingMessage}
                    onCancelReply={() => setReplyToMessage(null)}
                    onCancelEdit={() => setEditingMessage(null)}
                  />
                </div>
          ) : (
                <div className="flex flex-col h-[100dvh] max-h-[100dvh]">
                  <div className="p-2 md:p-4 border-b chat-header">
                    <div className="flex items-center">
                      <button className="mr-3 icon-button h-9 w-9" onClick={showLeftSidebar} aria-label="Back to chats">
                        <CircleArrowLeft size={20} />
                      </button>
                      <div className="flex items-center justify-between gap-3 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="relative cursor-pointer" onClick={() => handleViewDetails(currentChat)}>
                            <img 
                              src={currentChat.profileImage} 
                              alt="Profile"
                              className="w-10 h-10 md:w-12 md:h-12 cursor-pointer rounded-full object-cover border-2 border-gray-600"
                            />
                            <div className={`${onlineUsers.includes(currentChat._id)?'bg-green-500':'bg-gray-300'} w-2 h-2 md:w-3 md:h-3 rounded-full border border-white absolute top-1 right-0`} />
                          </div>
                          <div>
                            <h2 className="text-white font-semibold md:text-lg line-clamp-1">
                              {currentChat.userName || currentChat.name}
                            </h2>
                            <p className={`text-xs md:text-sm ${onlineUsers?.includes(currentChat._id)?'text-green-500':'text-gray-300'}`}>
                              {onlineUsers?.includes(currentChat?._id) ? (
                                <span>{typingUsers.includes(String(currentChat._id))
                                  ? `Typing${dots}`
                                  : 'Online'}</span>
                                
                              ) : (
                                <LastSeen time={currentChat?.lastSeen} />
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <Phone className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <Video className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <MoreVertical
                            className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden chat-surface">
                    <DirectMessageList
                      currentChat={currentChat}
                      onReply={beginReply}
                      onEdit={beginEdit}
                    />
                  </div>
                  <DirectMessageComposer
                    currentChat={currentChat}
                    replyTo={replyToMessage}
                    editingMessage={editingMessage}
                    onCancelReply={() => setReplyToMessage(null)}
                    onCancelEdit={() => setEditingMessage(null)}
                  />
                </div>
          )}
          </div>
      </div>
       {/* Drawer */}
          <div
            className={`fixed md:hidden top-0 right-0 h-full w-full z-50 transform transition-transform duration-500 ease-in-out ${
              showDrawer ? "translate-x-0" : "translate-x-full"
            }`}
          >
           <div className="h-full flex flex-col chat-app-shell w-full overflow-y-auto">
            <div className="p-3 border-b chat-header flex gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="icon-button h-9 w-9" onClick={closeRightSidebarMobile} aria-label="Close details">
                        <X size={20} />
                      </button>
              <h3 className="text-lg font-semibold">{rightSidebarContent}</h3>
            </div>
            <div className="flex items-center gap-4">
          <Search className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
          <MoreVertical className="w-4 h-4 text-white/70 hover:text-white cursor-pointer transition-colors" />
        </div>
            </div>
            
            <div className="flex-1">
              {rightSidebarContent === "Group Information" && (
                <GroupInfoPanel
                  currentGroup={currentChat}
                  isCompleted={isCompleted}
                  setIsCompleted={setIsCompleted}
                  currentUser={currentUser}
                  setCurrentPosition={showRightSidebarMobile}
                  setCurrentMember={setCurrentMember}
                  onlineUsers={onlineUsers}
                />
              )}
          
              {rightSidebarContent === "Add Member" && (
                <AddGroupMemberPanel
                  currentGroup={currentChat}
                  onlineUsers={onlineUsers}
                />
              )}
              {rightSidebarContent === "Group Members" && (
                <GroupMembersPanel
                  currentGroup={currentChat}
                  currentUser={currentUser}
                  setCurrentPosition={showRightSidebarMobile}
                  setCurrentMember={setCurrentMember}
                  onlineUsers={onlineUsers}
                />
              )}
                    {rightSidebarContent === "User Information" && (
                <MemberProfilePanel
                  showChat={showChatWindow}
                  currentMember={currentMember}
                  setCurrentPosition={setCurrentPosition}
                 closeRightSidebar={closeRightSidebarMobile}
                />
              )}
            </div>
          </div>
          </div>

        {/* Desktop View */}
        <div className="hidden md:flex flex-row h-screen w-full">
          {/* Left Sidebar */}
          <div className="flex-shrink-0 flex w-[31%] xl:w-[28%]">
            <AppNavigation
              open={open}
              currentUser={currentUser}
              currentPosition={currentPosition}
              setCurrentPosition={setCurrentPosition}
            />
            <div className="flex-1 py-2 border-r chat-panel overflow-y-auto">
              {currentPosition === "Chats" && (
                <ConversationList
                  currentUser={currentUser}
                  onlineUsers={onlineUsers}
                  showChat={showChatWindow}
                />
              )}
              {currentPosition === "Contacts" && (
                <ContactList
                  isLoading={false}
                  onlineUsers={onlineUsers}
                />
              )}
              {currentPosition === "Groups" && (
                <GroupList
                  currentUser={currentUser}
                />
              )}
              {currentPosition === "Add Member" && (
                <AddGroupMemberPanel
                  currentGroup={currentChat}
                />
              )}
              {currentPosition === "User Information" && (
                <MemberProfilePanel
                  currentMember={currentMember}
                  setCurrentPosition={setCurrentPosition}
                  backTo={backTo}
                />
              )}
              {currentPosition === "Profile" && (
                <ProfilePanel
                  currentUser={currentUser}
                  isCompleted={isCompleted}
                  setIsCompleted={setIsCompleted}
                />
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className={`flex-1 flex flex-col transition-all duration-500 ease-in-out ${
          showRightSidebar 
            ? "w-[47%]"
            : "w-[72%]"
        }`}>
            {!currentChat? (
              <EmptyChatState currentUser={currentUser} />
            ) : groupMode ? (
                  <div className="flex flex-col h-screen">
                    <div className="relative z-[1600] p-4 border-b chat-header">
                      <div className="flex items-center">
                        <div className="flex items-center justify-between gap-3 flex-1 w-full">
                          <div onClick={() => {
                            changeGroupFunction("Group Information")
                             setShowRightSidebar(!showRightSidebar);
                          }} className="flex items-center gap-3">
                            <div className="relative cursor-pointer">
                              <img 
                                src={currentChat?.profileImage} 
                                alt="Profile"
                                className="w-12 h-12 rounded-full object-cover border-2 border-gray-600"
                              />
                            </div>
                            <div>
                              <h2 className="text-white font-semibold text-lg line-clamp-1">
                                {currentChat?.userName || currentChat?.name}
                              </h2>
                            {noOfOnlineMembers>0 &&  <p className="text-sm text-white/70">
                                {noOfOnlineMembers} Members Online
                              </p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0 relative">
                            <Phone className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
                            <Video className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
                            <div className="relative" ref={dropdownRef}>
                              <MoreVertical 
                                onClick={() => setShowDropdown(!showDropdown)} 
                                className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" 
                              />
                              <div 
                                className={`absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/95 p-2 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur z-[2600]
                                  transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] 
                                  ${showDropdown 
                                    ? 'opacity-100 translate-y-0 visible' 
                                    : 'opacity-0 -translate-y-4 invisible'}`}
                              >
                                <ul className="space-y-1">
                                  {currentChat?.admin?._id == currentUser?._id && (
                                    <li
                                      onClick={() => changeGroupFunction("Add Member")}
                                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                    >
                                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-200"><UserPlus size={17} /></span>
                                      <span>Add member</span>
                                    </li>
                                  )}
                                  <li
                                    onClick={() => changeGroupFunction("Group Members")}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                  >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-200"><UsersRound size={17} /></span>
                                    <span>Group members</span>
                                  </li>
                                  <li
                                    onClick={() => changeGroupFunction("Group Information")}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                                  >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/10 text-amber-200"><Info size={17} /></span>
                                    <span>Group information</span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden chat-surface">
	                      <GroupMessageList
	                        currentGroup={currentChat}
	                        onReply={beginReply}
	                        onEdit={beginEdit}
	                        onMessageSender={openPrivateChatFromGroup}
	                      />
                    </div>
                    <GroupMessageComposer
                      currentGroup={currentChat}
                      replyTo={replyToMessage}
                      editingMessage={editingMessage}
                      onCancelReply={() => setReplyToMessage(null)}
                      onCancelEdit={() => setEditingMessage(null)}
                    />
                  </div>
            ) : (
                  <div className="flex flex-col h-screen">
                    <div className="p-4 border-b chat-header">
                      <div className="flex items-center justify-between gap-3 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="relative cursor-pointer"  onClick={()=>handleViewDetails(currentChat)} >
                            <img 
                              src={currentChat.profileImage} 
                              alt="Profile"
                              className="w-12 h-12 rounded-full object-cover border-2 border-gray-600"
                            />
                            <div className={`${onlineUsers.includes(currentChat._id)?'bg-green-500':'bg-gray-300'} w-3 h-3 rounded-full border border-white absolute top-1 right-0`} />
                          </div>
                          <div>
                            <h2 className="text-white font-semibold text-lg line-clamp-1">
                              {currentChat.userName || currentChat.name}
                            </h2>
                            <p className={`text-sm ${onlineUsers?.includes(currentChat._id)?'text-green-500':'text-gray-300'}`}>
                            {onlineUsers?.includes(currentChat._id) ? (
                                <span>{typingUsers.includes(String(currentChat._id))
                                  ? `Typing${dots}`
                                  : 'Online'}</span>
                                
                              ) : (
                                <LastSeen time={currentChat?.lastSeen} />
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <Phone className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <Video className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
                          <MoreVertical 
                            className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden chat-surface">
                      <DirectMessageList
                        currentChat={currentChat}
                        onReply={beginReply}
                        onEdit={beginEdit}
                      />
                    </div>
                    <DirectMessageComposer
                      currentChat={currentChat}
                      replyTo={replyToMessage}
                      editingMessage={editingMessage}
                      onCancelReply={() => setReplyToMessage(null)}
                      onCancelEdit={() => setEditingMessage(null)}
                    />
                  </div>
            )}
          </div>

          {/* Right Sidebar - Desktop */}
<div className={`flex-shrink-0 chat-panel border-l 
        transition-all duration-300 ease-in-out overflow-y-auto ${
          showRightSidebar ? "w-[25%] opacity-100" : "w-0 opacity-0"
        }`}
        style={{
          transition: "width 300ms ease-in-out, opacity 300ms ease-in-out"
        }}>
 <div className="h-full flex flex-col w-full">
            <div className="px-4 py-5 border-b chat-header flex items-center justify-between">
              <div className="flex items-center">
                <button onClick={closeRightSidebar} className="p-2 mr-2 icon-button cursor-pointer" aria-label="Close details">
                  <X size={22} />
                </button>
                <h3 className="text-xl font-semibold">{rightSidebarContent}</h3>
              </div>
              <div className="flex space-x-4">
                <Search className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
                <MoreVertical className="w-6 h-6 text-white/70 hover:text-white cursor-pointer transition-colors" />
              </div>
            </div>
            
            <div className="flex-1">
              {rightSidebarContent === "Group Information" && (
                <GroupInfoPanel
                  currentGroup={currentChat}
                  isCompleted={isCompleted}
                  setIsCompleted={setIsCompleted}
                  currentUser={currentUser}
                  setCurrentPosition={toggleRightSidebar}
                  setCurrentMember={setCurrentMember}
                  onlineUsers={onlineUsers}
                />
              )}
              {rightSidebarContent === "Add Member" && (
                <AddGroupMemberPanel
                  currentGroup={currentChat}
                  onlineUsers={onlineUsers}
                />
              )}
              {rightSidebarContent === "Group Members" && (
                <GroupMembersPanel
                  currentGroup={currentChat}
                  currentUser={currentUser}
                  setCurrentPosition={toggleRightSidebar}
                  setCurrentMember={setCurrentMember}
                  onlineUsers={onlineUsers}
                />
              )}
              {rightSidebarContent === "User Information" && (
                <MemberProfilePanel
                  showChat={showChatWindow}
                  currentMember={currentMember}
                  setCurrentPosition={setCurrentPosition}
                  closeRightSidebar={closeRightSidebar}
                />
              )}
            </div>
          </div>
</div>
        </div>
      </div>
    </>
  );
};

export default Chat;
