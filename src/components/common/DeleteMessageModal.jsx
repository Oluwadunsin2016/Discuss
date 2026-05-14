import React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const DeleteMessageModal = ({ isOpen, isDeleting = false, message, onClose, onConfirm }) => {
  if (!isOpen) return null;

  const attachmentCount = message?.attachments?.length || 0;

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-message-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-900/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-600">
              <Trash2 size={19} />
            </span>
            <div>
              <h2 id="delete-message-title" className="text-base font-semibold text-slate-100">
                Delete message?
              </h2>
              <p className="text-xs text-slate-400">This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition hover:bg-slate-800 hover:text-white"
            onClick={onClose}
            aria-label="Close delete message dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
            <p className="line-clamp-3 text-sm leading-relaxed text-slate-200">
              {message?.content || (attachmentCount ? `${attachmentCount} attachment${attachmentCount > 1 ? "s" : ""}` : "This message")}
            </p>
          </div>
          <div className="flex gap-3 rounded-xl border border-amber-500/25 bg-amber-100/45 p-3 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <p>Deleting removes this message for everyone in the conversation.</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 bg-slate-900/50 px-5 py-4">
          <button
            type="button"
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-red-900/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? <ButtonSpinner /> : <Trash2 size={16} />}
            Delete for everyone
          </button>
        </div>
      </section>
    </div>
  );
};

export default DeleteMessageModal;
