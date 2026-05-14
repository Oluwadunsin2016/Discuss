import React, { useMemo, useState } from "react";
import { FileText, Play } from "lucide-react";
import { formatFileSize } from "@/utils/media";
import MediaPreviewModal from "@/components/common/MediaPreviewModal";

const flattenMessages = (messages = []) => messages.filter((message) => message?.type !== "label");

const MediaGalleryPanel = ({ messages = [] }) => {
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const attachments = useMemo(() => (
    flattenMessages(messages).flatMap((message) =>
      (message.attachments || []).map((attachment) => ({
        ...attachment,
        messageId: message._id,
        createdAt: message.createdAt,
        sender: message.sender,
      }))
    )
  ), [messages]);

  const media = attachments.filter((attachment) => attachment.type === "image" || attachment.type === "video");
  const files = attachments.filter((attachment) => attachment.type === "file");

  return (
    <>
      <div className="space-y-5">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-100">Media</h4>
            <span className="text-xs text-slate-400">{media.length}</span>
          </div>
          {media.length ? (
            <div className="grid grid-cols-3 gap-2">
              {media.map((attachment, index) => (
                <button
                  key={`${attachment.url}-${index}`}
                  type="button"
                  onClick={() => setPreviewAttachment(attachment)}
                  className="group relative aspect-square overflow-hidden rounded-lg bg-slate-900 text-left"
                  aria-label={`Preview ${attachment.name || attachment.type}`}
                >
                  {attachment.type === "image" ? (
                    <img src={attachment.url} alt={attachment.name || "Shared media"} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />
                  ) : (
                    <>
                      <video src={attachment.url} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/25 text-white">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-white/10 bg-slate-950/40 p-3 text-sm text-slate-400">No media shared yet.</p>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-100">Docs</h4>
            <span className="text-xs text-slate-400">{files.length}</span>
          </div>
          <div className="space-y-2">
            {files.length ? files.map((attachment, index) => (
              <button
                key={`${attachment.url}-${index}`}
                type="button"
                onClick={() => setPreviewAttachment(attachment)}
                className="flex w-full items-center gap-3 rounded-lg border border-white/10 bg-slate-950/50 p-3 text-left transition hover:bg-slate-900"
              >
                <FileText size={20} className="text-cyan-300" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-slate-100">{attachment.name}</span>
                  <span className="text-xs text-slate-400">{formatFileSize(attachment.bytes || attachment.size)}</span>
                </span>
              </button>
            )) : (
              <p className="rounded-lg border border-white/10 bg-slate-950/40 p-3 text-sm text-slate-400">No documents shared yet.</p>
            )}
          </div>
        </section>
      </div>
      <MediaPreviewModal attachment={previewAttachment} onClose={() => setPreviewAttachment(null)} />
    </>
  );
};

export default MediaGalleryPanel;
