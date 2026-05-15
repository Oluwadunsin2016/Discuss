import React, { useEffect, useMemo, useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { Check, ChevronDown, Copy, Forward, Plus, Smile } from "lucide-react";

const quickReactions = ["👍", "❤️", "😂", "😮", "😢", "🙏", "👏"];
const menuHeight = 300;
const emojiPickerHeight = 340;
const editWindowMs = 12 * 60 * 60 * 1000;

const getOverlayPlacement = (trigger, overlayHeight) => {
  const bubble = trigger?.closest?.(".message-bubble") || trigger;
  const rect = bubble?.getBoundingClientRect?.();
  if (!rect) return "down";

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const spaceAbove = rect.top;
  const spaceBelow = viewportHeight - rect.bottom;

  if (spaceBelow < overlayHeight && spaceAbove > spaceBelow) return "up";
  return "down";
};

const userName = (user) =>
  user?.firstName || user?.lastName
    ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
    : user?.userName || "Unknown";

const canEditMessage = (message) => {
  const sentAt = new Date(message?.createdAt).getTime();
  return Number.isFinite(sentAt) && Date.now() - sentAt <= editWindowMs;
};

const groupReactions = (reactions = []) =>
  reactions.reduce((groups, reaction) => {
    const emoji = reaction.emoji;
    if (!groups[emoji]) groups[emoji] = [];
    groups[emoji].push(reaction);
    return groups;
  }, {});

const uniqueEmojiOrder = (reactions = []) => {
  const seen = new Set();
  return reactions.reduce((items, reaction) => {
    if (!seen.has(reaction.emoji)) {
      seen.add(reaction.emoji);
      items.push(reaction.emoji);
    }
    return items;
  }, []);
};

const ReactionDetails = ({ message, activeTab, setActiveTab, onClose, isOwn }) => {
  const reactions = useMemo(() => message.reactions || [], [message.reactions]);
  const groups = useMemo(() => groupReactions(reactions), [reactions]);
  const emojis = useMemo(() => uniqueEmojiOrder(reactions), [reactions]);
  const visibleReactions = activeTab === "all" ? reactions : groups[activeTab] || [];

  return (
    <div className={`absolute bottom-7 z-[140] w-[min(88vw,20rem)] lg:w-[min(88vw,24rem)] overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/95 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur ${isOwn ? "right-0" : "left-0"}`}>
      <div className="flex items-center gap-3 border-b border-slate-700/80 px-3 py-2 text-base">
        <button
          onClick={() => setActiveTab("all")}
          className={`rounded-lg px-2.5 py-1.5 ${activeTab === "all" ? "bg-cyan-500 text-slate-950" : "hover:bg-cyan-500/20"}`}
        >
          All {reactions.length}
        </button>
        {emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => setActiveTab(emoji)}
            className={`rounded-lg px-2.5 py-1.5 ${activeTab === emoji ? "bg-cyan-500 text-slate-950" : "hover:bg-cyan-500/20"}`}
          >
            <span className="mr-2">{emoji}</span>{groups[emoji]?.length || 0}
          </button>
        ))}
        <button onClick={onClose} className="ml-auto rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-cyan-500/20 hover:text-slate-100">Close</button>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {visibleReactions.map((reaction) => (
          <div key={`${reaction.user?._id || reaction.user}-${reaction.emoji}`} className="flex items-center gap-3 border-b border-slate-700/80 px-3 py-2.5 last:border-b-0">
            {reaction.user?.profileImage ? (
              <img src={reaction.user.profileImage} alt="" className="h-9 w-9 rounded-full object-cover" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-300 text-sm font-semibold">
                {userName(reaction.user).slice(0, 1)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{userName(reaction.user)}</div>
              {reaction.user?.email && <div className="truncate text-sm text-slate-400">{reaction.user.email}</div>}
            </div>
            <div className="text-2xl">{reaction.emoji}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const EmojiPickerPanel = ({ onReact, isOwn, placement }) => (
  <div
    className={`message-emoji-picker absolute z-[130] overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/95 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur ${
      placement === "up" ? "bottom-10" : "top-4"
    } ${isOwn ? "-right-[6rem]" : "-left-[6rem]"}`}
  >
    <EmojiPicker
      height={320}
      width={280}
      previewConfig={{ showPreview: false }}
      onEmojiClick={({ emoji }) => onReact(emoji)}
    />
  </div>
);

const ReactionTray = ({ onReact, onMore, isOwn }) => (
  <div className={`absolute -top-12 z-[130] flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/95 px-2 py-1 text-lg shadow-xl ring-1 ring-cyan-300/10 backdrop-blur ${isOwn ? "-right-[6rem]" : "-left-[6rem]"}`}>
    {quickReactions.map((emoji) => (
      <button key={emoji} onClick={() => onReact(emoji)} className="transition-transform hover:scale-125">
        {emoji}
      </button>
    ))}
    <button onClick={onMore} className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-400 text-white hover:bg-slate-500">
      <Plus size={16} />
    </button>
  </div>
);

const MenuButton = ({ children, onClick, danger = false, muted = false }) => (
  <button
    onClick={onClick}
    className={`block w-full px-5 py-1.5 text-left ${
      muted
        ? "text-slate-500 hover:bg-slate-800/80"
        : danger
          ? "hover:bg-rose-500 hover:text-white"
          : "hover:bg-cyan-500 hover:text-slate-950"
    }`}
  >
    {children}
  </button>
);

const MenuDivider = () => <div className="my-1 border-t border-slate-700/80" />;

const MessageMenu = ({
  canEdit,
  isPinned,
  message,
  messageContext,
  onReply,
  onReactMenu,
  onPin,
  onForward,
  onEdit,
  onCopy,
  onDelete,
  onMessageSender,
  onClose,
  isOwn,
  canPin,
  placement,
}) => {
  const showPin = canPin || messageContext === "private";
  const showGroupRecipientActions = !isOwn && messageContext === "group";
  const showReport = !isOwn;

  const dismissOnly = () => onClose?.();

  return (
    <div
      className={`absolute z-[999] w-56 overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950/95 py-1 text-[15px] text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur ${
        placement === "up" ? "bottom-8" : "top-8"
      } ${isOwn ? "right-0" : "left-0"}`}
    >
      <MenuButton onClick={onReply}>Reply</MenuButton>
      <MenuButton onClick={onReactMenu}>React</MenuButton>
      <MenuButton onClick={dismissOnly}>Star</MenuButton>
      {showPin && <MenuButton onClick={onPin}>{isPinned ? "Unpin" : "Pin"}</MenuButton>}
      <MenuButton
        onClick={() => {
          onClose?.();
          onForward?.(message);
        }}
      >
        <span className="flex items-center justify-between">
          Forward <Forward size={15} />
        </span>
      </MenuButton>
      <MenuButton onClick={onCopy}>
        <span className="flex items-center justify-between">
          Copy <Copy size={15} />
        </span>
      </MenuButton>
      {isOwn && canEdit && <MenuButton onClick={onEdit}>Edit</MenuButton>}
      {isOwn && <MenuButton onClick={dismissOnly}>Info</MenuButton>}

      {showGroupRecipientActions && (
        <>
          <MenuDivider />
          <MenuButton onClick={dismissOnly}>Reply privately</MenuButton>
          <MenuButton
            onClick={() => {
              onClose?.();
              onMessageSender?.(message?.sender);
            }}
          >
            Message {userName(message?.sender)}
          </MenuButton>
        </>
      )}
      {showReport && (
        <>
          <MenuDivider />
          <MenuButton onClick={dismissOnly}>Report</MenuButton>
        </>
      )}

      <MenuDivider />
      <MenuButton onClick={onDelete} danger>Delete</MenuButton>
      <MenuDivider />
      <MenuButton onClick={dismissOnly} muted>Select messages</MenuButton>
    </div>
  );
};

const MessageInteractions = ({
  message,
  isOwn,
  isDeleted,
  isPinned,
  canMutate,
  canPin = false,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onPin,
  onForward,
  onMessageSender,
  messageContext = "private",
}) => {
  const interactionRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reactionTrayOpen, setReactionTrayOpen] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [menuPlacement, setMenuPlacement] = useState("down");
  const [pickerPlacement, setPickerPlacement] = useState("down");
  const copiedTimeoutRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const reactions = useMemo(() => message.reactions || [], [message.reactions]);
  const emojis = useMemo(() => uniqueEmojiOrder(reactions), [reactions]);
  const hasReactions = reactions.length > 0;
  const canEdit = canMutate && !isDeleted && canEditMessage(message);
  const hasOpenOverlay = menuOpen || reactionTrayOpen || emojiPickerOpen || detailsOpen;

  const closeOverlays = () => {
    setMenuOpen(false);
    setReactionTrayOpen(false);
    setEmojiPickerOpen(false);
    setDetailsOpen(false);
  };

  useEffect(() => {
    if (!hasOpenOverlay) return undefined;

    const handlePointerDown = (event) => {
      if (interactionRef.current?.contains(event.target)) return;
      closeOverlays();
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [hasOpenOverlay]);

  const react = (emoji) => {
    onReact(message._id, emoji);
    closeOverlays();
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(message.content || "");
    setCopied(true);
    window.clearTimeout(copiedTimeoutRef.current);
    copiedTimeoutRef.current = window.setTimeout(() => setCopied(false), 1200);
    closeOverlays();
  };

  return (
    <div
      ref={interactionRef}
      className={hasOpenOverlay ? "message-overlay-open contents" : "contents"}
    >
      {!isDeleted && (
        <div
          className={`absolute top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center ${
            isOwn ? "-left-12" : "-right-12"
          }`}
        >
          <div className="relative">
          <button
            onClick={() => {
              setMenuOpen(false);
              setDetailsOpen(false);
              setEmojiPickerOpen(false);
              setReactionTrayOpen((open) => !open);
            }}
            className={`flex h-6 w-6 items-center justify-center rounded-full bg-slate-400/80 text-slate-700 opacity-0 shadow-md transition hover:opacity-100 group-hover:opacity-100 ${
              reactionTrayOpen || emojiPickerOpen ? "opacity-100" : ""
            }`}
            aria-label="React to message"
          >
            <Smile size={16} />
          </button>
          {(reactionTrayOpen || emojiPickerOpen) && (
            <div className={`absolute inset-0 z-[120]`}>
              <ReactionTray
                isOwn={isOwn}
                onReact={react}
                onMore={(event) => {
                  setMenuOpen(false);
                  setDetailsOpen(false);
                  setPickerPlacement(getOverlayPlacement(event.currentTarget, emojiPickerHeight));
                  setEmojiPickerOpen((open) => !open);
                }}
              />
              {emojiPickerOpen && (
                <EmojiPickerPanel
                  isOwn={isOwn}
                  placement={pickerPlacement}
                  onReact={react}
                />
              )}
            </div>
          )}
          </div>
        </div>
      )}

      <button
        onClick={(event) => {
          setReactionTrayOpen(false);
          setEmojiPickerOpen(false);
          setDetailsOpen(false);
          setMenuPlacement(getOverlayPlacement(event.currentTarget, menuHeight));
          setMenuOpen((open) => !open);
        }}
        className={`absolute right-1.5 top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow transition group-hover:flex ${
          menuOpen ? "flex" : ""
        }`}
        aria-label="Open message actions"
      >
        <ChevronDown size={14} />
      </button>

      {menuOpen && (
        <MessageMenu
          canEdit={canEdit}
          isPinned={isPinned}
          canPin={canPin}
          isOwn={isOwn}
          message={message}
          messageContext={messageContext}
          placement={menuPlacement}
          onClose={closeOverlays}
          onReply={() => {
            setMenuOpen(false);
            onReply(message);
          }}
          onReactMenu={() => {
            setMenuOpen(false);
            setDetailsOpen(false);
            setEmojiPickerOpen(false);
            setReactionTrayOpen(true);
          }}
          onPin={() => {
            setMenuOpen(false);
            onPin(message._id);
          }}
          onForward={onForward}
          onEdit={() => {
            setMenuOpen(false);
            onEdit(message);
          }}
          onCopy={copy}
          onDelete={() => {
            setMenuOpen(false);
            onDelete(message._id);
          }}
          onMessageSender={onMessageSender}
        />
      )}

      {hasReactions && (
        <div className={`absolute -bottom-5 z-[90] ${isOwn ? "right-4" : "left-4"}`}>
          <button
            onClick={() => {
              setMenuOpen(false);
              setReactionTrayOpen(false);
              setEmojiPickerOpen(false);
              setDetailsOpen((open) => !open);
            }}
            className="flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/95 px-2.5 py-0.5 text-base text-slate-100 shadow-lg ring-1 ring-cyan-300/10 backdrop-blur"
          >
            {emojis.slice(0, 3).map((emoji) => (
              <span key={emoji}>{emoji}</span>
            ))}
            <span className="ml-1 text-sm font-medium">{reactions.length}</span>
          </button>
          {detailsOpen && (
            <ReactionDetails
              message={message}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onClose={() => setDetailsOpen(false)}
              isOwn={isOwn}
            />
          )}
        </div>
      )}

      {copied && (
        <div className="absolute -top-8 right-2 z-40 flex items-center gap-1 rounded-full bg-slate-950 px-2 py-1 text-xs text-white">
          <Check size={12} /> Copied
        </div>
      )}
    </div>
  );
};

export default MessageInteractions;
