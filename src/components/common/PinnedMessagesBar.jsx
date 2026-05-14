import React, { useMemo, useState } from "react";
import { ChevronDown, MapPin, X } from "lucide-react";

const displayName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Someone";

const previewText = (message) => {
  if (message?.deletedForEveryone) return "This message was deleted";
  if (message?.content) return message.content;
  return message?.attachments?.[0]?.name || "Attachment";
};

const formatTime = (date) =>
  date
    ? new Date(date).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const PinnedMessagesBar = ({ messages = [], onJump }) => {
  const [open, setOpen] = useState(false);
  const pinnedMessages = useMemo(
    () =>
      messages
        .filter((message) => message && message.type !== "label" && !message.deletedForEveryone)
        .slice()
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)),
    [messages]
  );

  if (!pinnedMessages.length) return null;

  const firstPinned = pinnedMessages[0];
  const hasMultiple = pinnedMessages.length > 1;

  const jump = (message) => {
    onJump?.(message._id);
    setOpen(false);
  };

  return (
    <div className="relative z-[80]">
      <button
        type="button"
        onClick={() => (hasMultiple ? setOpen((value) => !value) : jump(firstPinned))}
        className="flex w-full items-center gap-3 rounded-2xl border border-cyan-300/15 bg-slate-950/95 px-3 py-2 text-left text-slate-100 shadow-xl shadow-slate-950/30 ring-1 ring-cyan-300/10 backdrop-blur transition hover:border-cyan-300/35"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-200">
          <MapPin size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-cyan-200">
            {hasMultiple ? `${pinnedMessages.length} pinned messages` : "Pinned message"}
          </span>
          <span className="mt-0.5 block truncate text-sm text-slate-200">
            {displayName(firstPinned.sender)}: {previewText(firstPinned)}
          </span>
        </span>
        {hasMultiple && <ChevronDown size={18} className={`text-slate-400 transition ${open ? "rotate-180" : ""}`} />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/98 p-2 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur">
          <div className="mb-1 flex items-center justify-between px-2 py-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">Pinned</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close pinned messages"
            >
              <X size={15} />
            </button>
          </div>
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {pinnedMessages.map((message) => (
              <button
                key={message._id}
                type="button"
                onClick={() => jump(message)}
                className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-cyan-400/10"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-200">
                  <MapPin size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-semibold text-slate-100">{displayName(message.sender)}</span>
                    <span className="shrink-0 text-[11px] text-slate-500">{formatTime(message.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-400">{previewText(message)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PinnedMessagesBar;
