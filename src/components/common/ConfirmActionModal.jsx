import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const ConfirmActionModal = ({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isLoading = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/15 text-rose-300">
              <AlertTriangle size={20} />
            </span>
            <h3 className="text-base font-semibold">{title}</h3>
          </div>
          <button onClick={onCancel} className="icon-button h-8 w-8" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm leading-6 text-slate-300">{description}</p>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-800 px-5 py-4">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-900 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <ButtonSpinner /> Working...
              </span>
            ) : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmActionModal;
