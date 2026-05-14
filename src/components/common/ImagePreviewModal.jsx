import React from "react";
import { X } from "lucide-react";

const ImagePreviewModal = ({ setViewProfilePicture, currentUser }) => {
  const closeViewImage = () => setViewProfilePicture(false);

  return (
    <div
      className="fixed inset-0 z-[2100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={closeViewImage}
    >
      <section
        className="flex h-full max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-2xl ring-1 ring-cyan-300/10"
        role="dialog"
        aria-modal="true"
        aria-label={`${currentUser?.userName || "User"} profile image preview`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 px-4 py-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-100">{currentUser?.userName || "Profile photo"}</h3>
            <p className="text-xs text-slate-400">Image preview</p>
          </div>
          <button
            type="button"
            onClick={closeViewImage}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close image viewer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-950/90 p-4">
          <div className="relative overflow-hidden rounded-xl shadow-2xl">
            <img
              className="max-h-[76vh] max-w-full object-contain"
              src={currentUser?.profileImage}
              alt={`${currentUser?.userName || "User"}'s profile`}
            />
            {!currentUser?.profileImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800">
                <span className="text-white/50">Loading image...</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ImagePreviewModal;
