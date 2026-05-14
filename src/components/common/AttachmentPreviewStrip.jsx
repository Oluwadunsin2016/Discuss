import React from "react";
import { FileText, X } from "lucide-react";
import { formatFileSize } from "@/utils/media";

const AttachmentPreviewStrip = ({ attachments = [], onRemove, onClear }) => {
  if (!attachments.length) return null;

  return (
    <div className="mb-2 rounded-xl border border-white/10 bg-slate-950/60 p-2">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
        <span>{attachments.length} attachment{attachments.length > 1 ? "s" : ""}</span>
        <button onClick={onClear} className="text-cyan-300 hover:text-cyan-100">Clear</button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {attachments.map((attachment, index) => (
          <div key={`${attachment.name}-${index}`} className="relative flex min-w-44 max-w-56 items-center gap-2 rounded-lg bg-slate-900/90 p-2">
            {attachment.type === "image" ? (
              <img src={attachment.previewUrl} alt="" className="h-12 w-12 rounded-md object-cover" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-cyan-400/15">
                <FileText size={20} />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-100">{attachment.name}</p>
              <p className="text-[11px] text-slate-400">{formatFileSize(attachment.size)}</p>
            </div>
            <button
              onClick={() => onRemove(index)}
              className="absolute -right-1 -top-1 rounded-full bg-slate-700 p-1 text-slate-100 hover:bg-rose-500"
              aria-label="Remove attachment"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttachmentPreviewStrip;
