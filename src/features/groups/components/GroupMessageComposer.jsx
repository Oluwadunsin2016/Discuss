import React, { useCallback, useEffect, useRef, useState } from "react";
import Emoji from "@/components/common/EmojiPicker";
import AttachmentPreviewStrip from "@/components/common/AttachmentPreviewStrip";
import { fileToAttachment } from "@/utils/media";
import { Paperclip, Send, Smile, X } from "lucide-react";
import { useEditGroupMessage, useSendMessage } from "@/api/groupMutation";
import { useAuth } from "@/context/AuthContext";
import socket from "@/main";
import { setToast } from "@/components/toast/toastUtils";

const GroupMessageComposer = ({
  currentGroup,
  replyTo,
  editingMessage,
  onCancelReply,
  onCancelEdit,
}) => {
const inputRef=useRef()
const emojiRef=useRef()
const fileInputRef=useRef()
const cursorRef=useRef(0)
const typingTimeoutRef=useRef(null)
const isTypingRef=useRef(false)
  const [msg, setMsg] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [emojiStatus, setemojiStatus] = useState(false);
  const [cursorPosition, setcursorPosition] = useState("")
  const {mutateAsync:sendMessage} = useSendMessage()
  const {mutateAsync:editMessage} = useEditGroupMessage()
  const { authUser:currentUser } = useAuth();

  const emitStopTyping = useCallback(() => {
    if (!currentUser?._id || !currentGroup?._id || !isTypingRef.current) return;
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = null;
    isTypingRef.current = false;
    socket.emit("stop-typing", {
      from: currentUser._id,
      groupId: currentGroup._id,
    });
  }, [currentGroup?._id, currentUser?._id]);

  const emitTyping = useCallback(() => {
    if (!currentUser?._id || !currentGroup?._id) return;
    if (!isTypingRef.current) {
      socket.emit("typing", {
        from: currentUser._id,
        groupId: currentGroup._id,
      });
      isTypingRef.current = true;
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping();
    }, 1500);
  }, [currentGroup?._id, currentUser?._id, emitStopTyping]);

  useEffect(() => {
    return () => {
      emitStopTyping();
      clearTimeout(typingTimeoutRef.current);
    };
  }, [emitStopTyping]);

   useEffect(() => {
      const handleClickOutside = (e) => {
        if (emojiRef.current && !emojiRef.current.contains(e.target)) {
          setemojiStatus(false);
        }
      };
  
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

  const rememberCursor = () => {
    const ref = inputRef.current;
    if (!ref) return;
    cursorRef.current = ref.selectionStart ?? msg.length;
  };

  const showEmojiPicker = () => {
    rememberCursor();
    setemojiStatus(!emojiStatus);
  };

  const handleEmojiClick=({emoji})=>{
  const ref=inputRef.current;
  if (!ref) return;

  setMsg((currentMessage) => {
    const insertAt = Math.min(
      Math.max(Number.isInteger(cursorRef.current) ? cursorRef.current : currentMessage.length, 0),
      currentMessage.length
    );
    const start=currentMessage.substring(0,insertAt)
    const end=currentMessage.substring(insertAt)
    const message= start + emoji + end
    const nextCursor = insertAt + emoji.length
    setcursorPosition(nextCursor)
    cursorRef.current = nextCursor
    requestAnimationFrame(() => {
      ref.focus()
      ref.setSelectionRange(nextCursor, nextCursor)
    })

    return message
  })
  emitTyping()
  }

  useEffect(() => {
    if (inputRef.current && cursorPosition !== "") {
      inputRef.current.selectionEnd=cursorPosition
    }
  }, [cursorPosition])

  useEffect(() => {
    if (editingMessage) {
      setMsg(editingMessage.content || "");
      const nextCursor = editingMessage.content?.length || 0;
      cursorRef.current = nextCursor;
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(nextCursor, nextCursor);
      });
    }
  }, [editingMessage])

  useEffect(() => {
    if (replyTo) {
      inputRef.current?.focus();
    }
  }, [replyTo])


  //   const handleSendMsg = async () => {
  //   const messageInfo={
  //     sender: currentUser._id,
  //     group: currentGroup._id,
  //     message:msg,
  //   }
  //  if (msg.length>0) {
  //    const response = await axios.post(sendMessageToGroupRoute, messageInfo);
  //   setMsg("")
  //   console.log(response);
  //  }
  //   socket.emit("send-group-message", messageInfo);
  //   messageInfo.createdAt = new Date()

  //   setMessages([...messages,messageInfo])

  // };
  
  // const sendChat=()=>{
  //   if (msg.length>0) {
  //     // handleSendMsg(msg)
  //     setMsg("")
  //   }
  //    }
   
  //    const handleKeyPress = (e) => {
  //      if (e.key === 'Enter' && !e.shiftKey) {
  //        e.preventDefault();
  //        sendChat();
  //      }
  //    };

	     const sendChat=async()=>{
	      const message = msg.trim();
	      if (message.length>0 || attachments.length > 0) {
        try {
        if (editingMessage) {
          await editMessage({
            messageId: editingMessage._id,
            message,
            groupId: currentGroup._id,
          }, { onSuccess: () => {
            setMsg("");
            cursorRef.current = 0;
            onCancelEdit?.();
            emitStopTyping();
            socket.emit("message-action", {
              type: "group",
              from: currentUser._id,
              groupId: currentGroup._id,
            });
          }});
          return;
        }
        //  handleSendMsg(msg)
	        await sendMessage({
	          from: currentUser._id,
	          groupId: currentGroup._id,
	          message,
	          attachments: attachments.map(({ dataUrl, name, mimeType, size, type }) => ({ dataUrl, name, mimeType, size, type })),
	          replyTo: replyTo?._id,
	        },{onSuccess:()=>{
	          setMsg("")
	          setAttachments([])
	          cursorRef.current = 0;
          onCancelReply?.();
          emitStopTyping();
          socket.emit("send-group-message", {
            from: currentUser._id,
            groupId: currentGroup._id,
          });
        }})
        
        emitStopTyping();
        } catch (error) {
          setToast("error", error?.response?.data?.message || "Unable to send group message");
        }
	      }
	    }

	    const handleFileChange = async (event) => {
	      const files = Array.from(event.target.files || []);
	      const nextAttachments = await Promise.all(files.map(fileToAttachment));
	      setAttachments((current) => [...current, ...nextAttachments]);
	      event.target.value = "";
	    };
    
    const handleKeyPress = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChat();
      }
    };
    
      // const handleInputChange = (e) => {
      //   const newMessage = e.target.value;
      //   setMsg(newMessage);
      //   socket.emit("typing", {
      //     from: currentUser._id,
      //    groupId: currentGroup._id,
      //   });
    
      //   // Debounce "stop-typing"
      //   clearTimeout(typingTimeout);
      //   typingTimeout = setTimeout(() => {
      //     socket.emit("stop-typing", {
      //       from: currentUser._id,
      //      groupId: currentGroup._id,
      //     });
      //   }, 3000); // stop after 1 second of no typing
      // };




  return (
    <div className="p-2 md:p-4 border-t chat-header flex-shrink-0">
    {(replyTo || editingMessage) && (
      <div className="mb-2 flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/50 px-3 py-2 text-sm text-slate-200">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-cyan-300">{editingMessage ? "Editing message" : `Replying to ${replyTo?.sender?.userName || "message"}`}</p>
          <p className="truncate text-xs text-slate-400">{editingMessage?.content || replyTo?.content}</p>
        </div>
        <button className="icon-button h-8 w-8" onClick={editingMessage ? onCancelEdit : onCancelReply} aria-label="Cancel message action">
          <X size={16} />
        </button>
      </div>
	    )}
	    <AttachmentPreviewStrip
	      attachments={attachments}
	      onRemove={(index) => setAttachments((current) => current.filter((_, itemIndex) => itemIndex !== index))}
	      onClear={() => setAttachments([])}
	    />
	    <div className="flex !items-center !gap-2 md:!gap-3">
	      <button onClick={() => fileInputRef.current?.click()} className="icon-button h-10 w-10" aria-label="Attach file">
	        <Paperclip className="w-4 h-4 md:w-5 md:h-5" />
	      </button>
	      <input
	        ref={fileInputRef}
	        type="file"
	        multiple
	        onChange={handleFileChange}
	        className="hidden"
	        accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
	      />
      <div className="flex flex-1 items-center gap-1 chat-control rounded-full focus-within:ring-2 focus-within:ring-cyan-400/70 transition-all min-w-0 pl-1.5">
        <div ref={emojiRef} className="relative shrink-0">
          <div className={`
            absolute bottom-12 left-0 z-50
            transition-all duration-500 ease-in-out
            transform
            ${emojiStatus
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 translate-y-16 invisible'}
          `}>
            <Emoji handleEmojiClick={handleEmojiClick} />
          </div>
          <button
            type="button"
            onMouseDown={rememberCursor}
            onClick={showEmojiPicker}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-cyan-200"
            aria-label="Choose emoji"
          >
            <Smile className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
        <textarea
        ref={inputRef}
          value={msg}
          onChange={(e) => {
            const nextMessage = e.target.value;
            setMsg(nextMessage)
            cursorRef.current = e.target.selectionStart ?? nextMessage.length
            if (nextMessage.trim()) {
              emitTyping();
            } else {
              emitStopTyping();
            }
          }}
          onKeyDown={handleKeyPress}
	          onClick={(e) => { cursorRef.current = e.currentTarget.selectionStart ?? msg.length; }}
	          onKeyUp={(e) => { cursorRef.current = e.currentTarget.selectionStart ?? msg.length; }}
	          onSelect={(e) => { cursorRef.current = e.currentTarget.selectionStart ?? msg.length; }}
	          onBlur={() => {
              rememberCursor();
              emitStopTyping();
            }}
          placeholder="Type your message..."
          className="w-full bg-transparent py-2 pr-3 text-sm md:text-base text-slate-100 placeholder-slate-500 resize-none focus:outline-none max-h-32"
          rows={1}
        />
        
      </div> 
        <button
	          onClick={sendChat}
	          disabled={!msg.trim() && attachments.length === 0}
          className="p-2 md:p-3 bg-cyan-400 text-slate-950 rounded-full hover:bg-cyan-300 disabled:opacity-45 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
          aria-label="Send group message"
        >
          <Send className="w-4 h-4 md:w-5 md:h-5" />
        </button>
    </div> 
    </div> 
  );
};

export default GroupMessageComposer;
