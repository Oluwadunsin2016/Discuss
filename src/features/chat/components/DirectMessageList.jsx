import React, { useEffect, useRef, useState } from "react";
import { Check, CheckCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  useDeleteMessage,
  useGetMessageHistory,
  useToggleMessagePin,
  useToggleMessageReaction,
} from "@/api/messageMutation";
import { useChatStore } from "@/store/useChatStore";
import socket from "@/main";
import MessageInteractions from "@/components/common/MessageInteractions";
import MessageAttachments from "@/components/common/MessageAttachments";
import DeleteMessageModal from "@/components/common/DeleteMessageModal";
import PinnedMessagesBar from "@/components/common/PinnedMessagesBar";
import ForwardMessageModal from "@/components/common/ForwardMessageModal";
import { setToast } from "@/components/toast/toastUtils";
import { LiaCheckDoubleSolid, LiaCheckSolid } from "react-icons/lia";


const DirectMessageList = ({ currentChat, onReply, onEdit }) => {
  const { data } = useGetMessageHistory(currentChat._id);
  const [messages, setMessages] = useState()
  const scrollRef = useRef();
  const messageRefs = useRef(new Map());
  const highlightTimeoutRef = useRef(null);
  const { authUser } = useAuth();
  const { privateMessages, privateMessagesPeerId, onlineUsers } = useChatStore();
  const { mutateAsync: deleteMessage, isPending: isDeletingMessage } = useDeleteMessage();
  const { mutateAsync: toggleReaction } = useToggleMessageReaction();
  const { mutateAsync: togglePin } = useToggleMessagePin();
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [messageToForward, setMessageToForward] = useState(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);


useEffect(() => {
  setMessages(data)
}, [data])


  useEffect(() => {
    if (scrollRef.current) {
      const x = window.scrollX;
      scrollRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
      window.scrollTo(x, window.scrollY);
    }
  }, [messages]);

     useEffect(() => {
   if (privateMessages?.length>0 && privateMessagesPeerId === String(currentChat?._id)) {
    setMessages(privateMessages)
   }
     }, [privateMessages, privateMessagesPeerId, currentChat?._id])

  useEffect(() => () => clearTimeout(highlightTimeoutRef.current), []);

  const time = (message) => {
    if (message) {
      const dateObj = new Date(message.createdAt);
      return dateObj.toLocaleString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!messageToDelete) return;
    await deleteMessage({ messageId: messageToDelete._id, chatId: currentChat?._id });
    socket.emit("message-action", { type: "private", from: authUser?._id, to: currentChat?._id });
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
    (message) =>
      message?.type !== "label" &&
      message?.pinnedBy?.some((user) => String(user?._id || user) === String(authUser?._id))
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-visible">
      {pinnedMessages.length > 0 && (
        <div className="shrink-0 px-4 pt-3 md:px-8">
          <PinnedMessagesBar messages={pinnedMessages} onJump={jumpToMessage} />
        </div>
      )}
      <div className="flex-1 space-y-4 overflow-y-auto overflow-x-visible p-4 md:space-y-5 md:p-8">
        {messages &&
          messages?.map((message) =>
            message.type === "label" ? (
              <div key={message._id} className="my-4 text-center">
                <span className="rounded-full bg-slate-900/60 px-3 py-1 text-slate-300 text-xs md:text-sm border border-white/10">
                  {message.label}
                </span>
              </div>
            ) : (
              <MessageBubble
      key={message._id}
      message={message}
      isOwn={message.sender._id === authUser._id}
      time={time}
      recipientId={currentChat?._id}
      isRecipientOnline={onlineUsers?.includes(currentChat?._id)}
      currentUserId={authUser?._id}
      isHighlighted={highlightedMessageId === String(message._id)}
      messageNodeRef={(node) => setMessageNode(message._id, node)}
      onReply={onReply}
      onEdit={onEdit}
      onDelete={() => setMessageToDelete(message)}
      onForward={() => setMessageToForward(message)}
      onJumpToMessage={jumpToMessage}
      onReact={async (messageId, emoji) => {
        await toggleReaction({ messageId, emoji, chatId: currentChat?._id });
        socket.emit("message-action", { type: "private", from: authUser?._id, to: currentChat?._id });
      }}
      onPin={async (messageId) => {
        try {
          await togglePin({ messageId, chatId: currentChat?._id });
          socket.emit("message-action", { type: "private", from: authUser?._id, to: currentChat?._id });
        } catch (error) {
          setToast("error", error?.response?.data?.message || "Unable to update pinned message");
        }
      }}
    />
            )
          )}
        <div ref={scrollRef} />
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
        source="private"
        onClose={() => setMessageToForward(null)}
      />
    </div>
  );
};

export default DirectMessageList;


const MessageBubble = ({
  message,
  isOwn,
  time,
  recipientId,
  isRecipientOnline,
  currentUserId,
  isHighlighted,
  messageNodeRef,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onPin,
  onForward,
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
  const isPinned = message.pinnedBy?.some((user) => (user?._id || user) === currentUserId);
  const hasReactions = (message.reactions || []).length > 0;
  const messageStatus = getPrivateMessageStatus(message, recipientId, isRecipientOnline);

  return (
    <div ref={messageNodeRef} className={`message-row relative z-0 flex scroll-mt-24 ${isOwn ? 'justify-end' : 'justify-start'} animate-fadeIn ${hasReactions ? "mb-8" : ""}`}>
      <div
        className={`message-bubble group relative z-10 max-w-[85%] shadow-lg md:max-w-sm lg:max-w-lg px-3.5 pt-3 pb-6 rounded-2xl border transition-all duration-700 ease-out hover:z-40 focus-within:z-40 ${
          isHighlighted
            ? "bg-amber-200 text-slate-950 border-amber-300 shadow-2xl shadow-amber-300/30 ring-1 ring-amber-300/70"
            : isOwn
              ? "bg-cyan-500 text-slate-950 border-cyan-300/30"
              : "bg-slate-800/90 text-slate-100 border-white/10"
        } ${
          isOwn ? "ml-auto rounded-br-md" : "rounded-bl-md"
        } ${
          removePadding ? "" : isOwn ? "pr-20" : "pr-16"
        }`}
      >
        <MessageInteractions
          message={message}
          isOwn={isOwn}
          isDeleted={isDeleted}
          isPinned={isPinned}
          canMutate={isOwn}
          canPin
          messageContext="private"
          onReply={onReply}
          onEdit={onEdit}
          onDelete={onDelete}
          onReact={onReact}
          onPin={onPin}
          onForward={onForward}
        />
        {isPinned && <div className={`mb-1 text-[11px] ${isOwn ? "text-slate-700" : "text-amber-200"}`}>Pinned</div>}
        {message.isForwarded && !isDeleted && (
          <div className={`mb-1 flex items-center gap-1 text-[11px] italic ${isOwn ? "text-slate-700" : "text-slate-400"}`}>
            Forwarded
          </div>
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
	        {message.content && (
	          <p ref={messageRef} className={`text-sm leading-relaxed break-words ${isDeleted ? "italic opacity-70" : ""}`}>
	            {message.content}
	          </p>
	        )}
        {message.isEdited && !isDeleted && (
          <span className={`mt-1 block text-[10px] ${isOwn ? "text-slate-700" : "text-slate-500"}`}>edited</span>
        )}
        <p
          className={`text-[11px] mt-1 flex items-center absolute right-2 bottom-1 ${
            isOwn ? 'text-slate-800/80' : 'text-slate-400'
          }`}
        >
          {time(message)}
          {isOwn && <PrivateMessageStatusIcon status={messageStatus} />}
        </p>
      </div>
    </div>
  );
};

const normalizeId = (value) => String(value?._id || value || "");

const getPrivateMessageStatus = (message, recipientId, isRecipientOnline) => {
  const recipient = normalizeId(recipientId);
  const unreadBy = (message?.unreadBy || []).map(normalizeId);

  if (recipient && !unreadBy.includes(recipient)) return "read";
  if (isRecipientOnline) return "delivered";
  return "sent";
};

const PrivateMessageStatusIcon = ({ status }) => {
  if (status === "read") {
    return <LiaCheckDoubleSolid size={16} strokeWidth={1.5} className="ml-1 shrink-0 text-blue-700 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]" aria-label="Read" />;
  }

  if (status === "delivered") {
    return <LiaCheckDoubleSolid size={16} strokeWidth={1.5} className="ml-1 shrink-0 text-slate-800/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]" aria-label="Delivered" />;
  }
  return <LiaCheckSolid size={16} strokeWidth={1.5} className="ml-1 shrink-0 text-slate-800/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]" aria-label="Sent" />;
};
