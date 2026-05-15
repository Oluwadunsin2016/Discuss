
import React, { useEffect, useRef, useState } from "react";
import {
  useDeleteGroupMessage,
  useGetMessageHistory,
  useToggleGroupMessagePin,
  useToggleGroupMessageReaction,
} from "@/api/groupMutation";
import { useAuth } from "@/context/AuthContext";
import { useChatStore } from "@/store/useChatStore";
import socket from "@/main";
import MessageInteractions from "@/components/common/MessageInteractions";
import MessageAttachments from "@/components/common/MessageAttachments";
import DeleteMessageModal from "@/components/common/DeleteMessageModal";
import PinnedMessagesBar from "@/components/common/PinnedMessagesBar";
import ForwardMessageModal from "@/components/common/ForwardMessageModal";
import { setToast } from "@/components/toast/toastUtils";

const GroupMessageList = ({
  currentGroup,
  onReply,
  onEdit,
  onMessageSender,
}) => {
   const {data} = useGetMessageHistory(currentGroup._id)
      const { authUser } = useAuth();
        const [messages, setMessages] = useState()
        const { groupMessages, groupMessagesGroupId } = useChatStore();
        const { mutateAsync: deleteGroupMessage, isPending: isDeletingMessage } = useDeleteGroupMessage();
        const { mutateAsync: toggleReaction } = useToggleGroupMessageReaction();
        const { mutateAsync: togglePin } = useToggleGroupMessagePin();
        const [messageToDelete, setMessageToDelete] = useState(null);
        const [messageToForward, setMessageToForward] = useState(null);
        const [highlightedMessageId, setHighlightedMessageId] = useState(null);

  const scrollRef=useRef()
  const messageRefs = useRef(new Map())
  const highlightTimeoutRef = useRef(null)

  useEffect(() => {
    setMessages(data)
  }, [data])


     useEffect(() => {
     if (groupMessages?.length>0 && groupMessagesGroupId === String(currentGroup?._id)) {
      setMessages(groupMessages)
     }
       }, [groupMessages, groupMessagesGroupId, currentGroup?._id])

useEffect(() => () => clearTimeout(highlightTimeoutRef.current), []);


useEffect(() => {
  if (scrollRef.current) {
    const el = scrollRef.current;
    // Lock current horizontal scroll before scrolling vertically
    const x = window.scrollX;
    el.scrollIntoView({ behavior: "smooth", block: "end" });
    window.scrollTo(x, window.scrollY);
  }
}, [messages]);

 

const time=(message)=>{
    if (message) {
         const dateObj = new Date(message.createdAt);

        const timeIn12Hrs = dateObj.toLocaleString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });

        return timeIn12Hrs;
    }
  }

  const handleConfirmDelete = async () => {
    if (!messageToDelete) return;
    await deleteGroupMessage({ messageId: messageToDelete._id, groupId: currentGroup?._id });
    socket.emit("message-action", { type: "group", from: authUser?._id, groupId: currentGroup?._id });
    setMessageToDelete(null);
  };

  const setMessageNode = (messageId, node) => {
    if (!messageId) return;
    const id = String(messageId);
    if (node) {
      messageRefs.current.set(id, node);
    } else {
      messageRefs.current.delete(id);
    }
  };

  const jumpToMessage = (replyTo) => {
    const targetId = replyTo?._id || replyTo;
    if (!targetId) return;

    const node = messageRefs.current.get(String(targetId));
    if (!node) return;

    node.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMessageId(String(targetId));
    clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(() => setHighlightedMessageId(null), 1800);
  };

  const pinnedMessages = (messages || []).filter(
    (message) => message?.type !== "label" && message?.messageType !== "system" && (message?.pinnedBy || []).length > 0
  );

  const renderSystemEventText = (message) => {
    const actor = message?.systemEvent?.actor || message?.sender;
    const target = message?.systemEvent?.target;
    const actorIsCurrentUser = actor?._id === authUser?._id;
    const targetIsCurrentUser = target?._id === authUser?._id;
    const actorName = actorIsCurrentUser ? "You" : userDisplayName(actor);
    const targetName = targetIsCurrentUser ? "you" : userDisplayName(target);

    if (message?.systemEvent?.type === "member_added") {
      return `${actorName} added ${targetName}.`;
    }

    if (message?.systemEvent?.type === "member_removed") {
      return `${actorName} removed ${targetName}.`;
    }

    return message?.content;
  };


  

  return (
    <div className="flex h-full min-h-0 flex-col overflow-visible">
{pinnedMessages.length > 0 && (
  <div className="shrink-0 px-4 pt-3 md:px-8">
    <PinnedMessagesBar messages={pinnedMessages} onJump={jumpToMessage} />
  </div>
)}
<div className="flex-1 space-y-4 overflow-y-auto overflow-x-visible p-4 md:space-y-5 md:p-8">

{messages &&
        messages?.map(message =>
  message.type === 'label' ? (
    <div key={message._id} className="my-4 text-center">
     <span className="rounded-full bg-slate-900/60 px-3 py-1 text-slate-300 text-xs md:text-sm border border-white/10">{message.label}</span>
    </div>
  ) : message.messageType === "system" ? (
    <div key={message._id} className="my-4 text-center">
      <span className="inline-flex max-w-[90%] items-center rounded-full border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 shadow-lg ring-1 ring-cyan-300/5 md:text-sm">
        {renderSystemEventText(message)}
      </span>
    </div>
  ) : (

    <MessageBubble
    key={message._id}
    message={message}
    isOwn={message.sender._id === authUser._id}
    time={time}
    currentUserId={authUser?._id}
    canPin={String(currentGroup?.admin?._id || currentGroup?.admin || "") === String(authUser?._id)}
    isHighlighted={highlightedMessageId === String(message._id)}
    messageNodeRef={(node) => setMessageNode(message._id, node)}
    onReply={onReply}
    onEdit={onEdit}
    onDelete={() => setMessageToDelete(message)}
    onForward={() => setMessageToForward(message)}
    onJumpToMessage={jumpToMessage}
    onReact={async (messageId, emoji) => {
      await toggleReaction({ messageId, emoji, groupId: currentGroup?._id });
      socket.emit("message-action", { type: "group", from: authUser?._id, groupId: currentGroup?._id });
    }}
	    onPin={async (messageId) => {
        try {
	        await togglePin({ messageId, groupId: currentGroup?._id });
	        socket.emit("message-action", { type: "group", from: authUser?._id, groupId: currentGroup?._id });
        } catch (error) {
          setToast("error", error?.response?.data?.message || "Unable to update pinned message");
        }
	    }}
	    onMessageSender={onMessageSender}
	  />
  )
)}
    <div ref={scrollRef}/>
    </div>
      <DeleteMessageModal
      isOpen={!!messageToDelete}
      isDeleting={isDeletingMessage}
      message={messageToDelete}
      onClose={() => setMessageToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
      <ForwardMessageModal
        isOpen={!!messageToForward}
        message={messageToForward}
        source="group"
        onClose={() => setMessageToForward(null)}
      />
    </div>
  );
};

export default GroupMessageList;

const userDisplayName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Someone";


const MessageBubble = ({
  message,
  isOwn,
  time,
  canPin,
  isHighlighted,
  messageNodeRef,
  onReply,
  onEdit,
	  onDelete,
	  onReact,
	  onPin,
    onForward,
	  onMessageSender,
    onJumpToMessage,
	}) => {
  const [removePadding, setRemovePadding] = useState(false);
  const messageRef = useRef(null);

  useEffect(() => {
    const el = messageRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      setRemovePadding(width >= 80); // 5rem = 80px
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isDeleted = message.deletedForEveryone;
  const isPinned = (message.pinnedBy || []).length > 0;
  const hasReactions = (message.reactions || []).length > 0;

  return (
    <div
		ref={messageNodeRef}
		className={`message-row relative z-0 flex scroll-mt-24 ${isOwn ? 'justify-end' : 'justify-start'} animate-fadeIn ${hasReactions ? "mb-8" : ""}`}
>
		<div   className={`message-bubble group relative z-10 max-w-[85%] shadow-lg md:max-w-sm lg:max-w-lg px-3.5 pt-3 pb-6 rounded-2xl border transition-all duration-700 ease-out hover:z-40 focus-within:z-40 ${
          isHighlighted
            ? "bg-amber-200 text-slate-950 border-amber-300 shadow-2xl shadow-amber-300/30 ring-1 ring-amber-300/70"
            : isOwn
              ? "bg-cyan-500 text-slate-950 border-cyan-300/30"
              : "bg-slate-800/90 text-slate-100 border-white/10"
        } ${
          isOwn ? "ml-auto rounded-br-md" : "rounded-bl-md"
        } ${
          removePadding ? "" : "pr-16"
        }`}>
  <MessageInteractions
    message={message}
    isOwn={isOwn}
    isDeleted={isDeleted}
	    isPinned={isPinned}
	    canMutate={isOwn}
      canPin={canPin}
	    messageContext="group"
	    onReply={onReply}
    onEdit={onEdit}
    onDelete={onDelete}
	    onReact={onReact}
	    onPin={onPin}
      onForward={onForward}
	    onMessageSender={onMessageSender}
	  />
  {isPinned && <div className={`mb-1 text-[11px] ${isOwn ? "text-slate-700" : "text-amber-200"}`}>Pinned</div>}
  {message.isForwarded && !isDeleted && (
    <div className={`mb-1 text-[11px] italic ${isOwn ? "text-slate-700" : "text-slate-400"}`}>Forwarded</div>
  )}
  {!isOwn&& (
                <p className="text-xs font-semibold mb-1 text-cyan-300">{message?.sender?.firstName} {message?.sender?.lastName}</p>
              )}
	  {message.replyTo && (
	    <button
        type="button"
        onClick={() => onJumpToMessage?.(message.replyTo)}
        className={`mb-2 block w-full rounded-lg border-l-4 px-3 py-2 text-left text-xs transition hover:brightness-110 ${isOwn ? "border-cyan-700 bg-white/35 text-slate-800" : "border-cyan-300 bg-white/5 text-slate-300"}`}
      >
	      <div className={`${isOwn ? "text-blue-700" : "text-cyan-300"} font-semibold`}>{message.replyTo?.sender?.userName || "Reply"}</div>
	      <div className="truncate text-sm">{message.replyTo?.deletedForEveryone ? "This message was deleted" : message.replyTo?.content || message.replyTo?.attachments?.[0]?.name || "Attachment"}</div>
	    </button>
	  )}
	  <MessageAttachments attachments={message.attachments} isOwn={isOwn} />
	  {message?.content && (
	    <p ref={messageRef} className={`text-sm leading-relaxed break-words ${isDeleted ? "italic opacity-70" : ""}`}>{message?.content}</p>
	  )}
  {message.isEdited && !isDeleted && (
    <span className={`mt-1 block text-[10px] ${isOwn ? "text-slate-700" : "text-slate-500"}`}>edited</span>
  )}
  <p  className={`text-xs mt-1 flex items-center absolute right-2 bottom-1 ${
            isOwn ? 'text-slate-800/80' : 'text-slate-400'
         }`}>
   {time(message)}
  </p>
</div>
</div>
  );
};
    // <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}>
    //   <div
    //     className={`max-w-[85%] shadow md:max-w-xs lg:max-w-md px-3 pt-3 pb-5 text-white rounded-2xl relative ${
    //       isOwn
    //         ? `bg-gradient-to-r from-slate-200/30 to-purple-500/20 ml-auto ${
    //             removePadding ? '' : 'pr-20'
    //           }`
    //         : `bg-white/20 backdrop-blur-sm ${
    //             removePadding ? '' : 'pr-16'
    //           }`
    //     }`}
    //   >
    //     <p ref={messageRef} className="text-sm leading-relaxed break-words">
    //       {message.content}
    //     </p>
    //     <p
    //       className={`text-xs mt-1 flex items-center absolute right-2 bottom-1 ${
    //         isOwn ? 'text-white/80' : 'text-white/60'
    //       }`}
    //     >
    //       {time(message)}
    //       {/* {isOwn && renderStatusIcon(getMessageStatus(message))} */}
    //     </p>
    //   </div>
    // </div>
