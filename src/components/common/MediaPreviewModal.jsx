import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, X } from "lucide-react";
import { downloadAttachment, formatFileSize } from "@/utils/media";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const MediaPreviewModal = ({ attachment, title, onClose }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!attachment) return null;

  const name = title || attachment.name || "Preview";
  const size = formatFileSize(attachment.bytes || attachment.size);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadAttachment(attachment);
    } finally {
      setIsDownloading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        className="flex h-full max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10"
        role="dialog"
        aria-modal="true"
        aria-label={`Preview ${name}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 px-4 py-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-100">{name}</h3>
            <p className="text-xs text-slate-400">{size || attachment.mimeType || "Attachment"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              aria-label="Download attachment"
            >
              {isDownloading ? <ButtonSpinner /> : <Download size={18} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-950/90 p-4">
          {attachment.type === "image" && (
            <img src={attachment.url} alt={name} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
          )}

          {attachment.type === "video" && (
            <video src={attachment.url} controls autoPlay className="max-h-full max-w-full rounded-lg bg-black shadow-2xl" />
          )}

          {attachment.type === "file" && (
            attachment.mimeType === "application/pdf" ? (
              <iframe title={name} src={attachment.url} className="h-full min-h-[65vh] w-full rounded-lg border border-slate-700 bg-white" />
            ) : (
              <div className="flex max-w-md flex-col items-center rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
                  <FileText size={32} />
                </div>
                <h4 className="max-w-full truncate text-base font-semibold text-slate-100">{name}</h4>
                <p className="mt-2 text-sm text-slate-400">This file type cannot be previewed inline yet. You can download it here in the app.</p>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="mt-5 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  {isDownloading ? "Downloading..." : "Download file"}
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default MediaPreviewModal;
