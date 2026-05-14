import React, { useState } from "react";
import { Download, FileText } from "lucide-react";
import { formatFileSize } from "@/utils/media";
import MediaPreviewModal from "@/components/common/MediaPreviewModal";

const MessageAttachments = ({ attachments = [], isOwn }) => {
  const [previewAttachment, setPreviewAttachment] = useState(null);

  if (!attachments.length) return null;

  return (
    <>
      <div className="mb-2 grid gap-2">
        {attachments.map((attachment, index) => {
          const key = `${attachment.url || attachment.name}-${index}`;

          if (attachment.type === "image") {
            return (
              <button key={key} onClick={() => setPreviewAttachment(attachment)} className="block w-full max-w-full overflow-hidden rounded-xl text-left">
                <img src={attachment.url} alt={attachment.name || "Shared image"} className="max-h-72 w-full object-cover" />
              </button>
            );
          }

          if (attachment.type === "video") {
            return (
              <button key={key} onClick={() => setPreviewAttachment(attachment)} className="relative w-full max-w-full overflow-hidden rounded-xl text-left">
                <video src={attachment.url} className="max-h-72 w-full rounded-xl bg-slate-950" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-sm font-semibold text-white">Preview video</span>
              </button>
            );
          }

          return (
            <button
              key={key}
              onClick={() => setPreviewAttachment(attachment)}
              className={`flex w-full max-w-full min-w-0 items-center gap-3 overflow-hidden rounded-xl border px-3 py-2 text-left ${
                isOwn ? "border-cyan-700/30 bg-white/25" : "border-white/10 bg-slate-950/45"
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isOwn ? "bg-cyan-700/20" : "bg-cyan-400/15"}`}>
                <FileText size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{attachment.name || "Attachment"}</span>
                <span className={`block text-xs ${isOwn ? "text-slate-700" : "text-slate-400"}`}>
                  {formatFileSize(attachment.bytes || attachment.size)}
                </span>
              </span>
              <Download size={18} className="shrink-0" />
            </button>
          );
        })}
      </div>
      <MediaPreviewModal attachment={previewAttachment} onClose={() => setPreviewAttachment(null)} />
    </>
  );
};

export default MessageAttachments;
