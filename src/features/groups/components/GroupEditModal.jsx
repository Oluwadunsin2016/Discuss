import React, { useEffect, useState } from "react";
import { Save, X } from "lucide-react";
import { useUpdateGroup } from "@/api/groupMutation";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

export default function GroupEditModal({ isOpen, onClose, group }) {
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const { mutateAsync: updateGroup, isPending } = useUpdateGroup();

  useEffect(() => {
    if (!group) return;
    setGroupName(group.name || "");
    setGroupDescription(group.description || "");
  }, [group]);

  const handleUpdateGroup = async () => {
    try {
      await updateGroup({
        groupId: group._id,
        name: groupName.trim(),
        description: groupDescription.trim(),
      });
      setToast("success", "Group updated successfully");
      onClose();
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to update group");
    }
  };

  const isFormValid = groupName.trim().length >= 2;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10"
        role="dialog"
        aria-modal="true"
        aria-label="Edit group"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-900/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">Edit group</h2>
            <p className="text-xs text-slate-400">Update the room name and what it is about.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Group name</span>
            <input
              type="text"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="Enter group name"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
              maxLength={50}
            />
            <span className="mt-1 block text-right text-xs text-slate-500">{groupName.length}/50</span>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Description</span>
            <textarea
              value={groupDescription}
              onChange={(event) => setGroupDescription(event.target.value)}
              placeholder="What should members know about this group?"
              rows={5}
              className="min-h-32 w-full resize-none rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
              maxLength={240}
            />
            <span className="mt-1 block text-right text-xs text-slate-500">{groupDescription.length}/240</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 bg-slate-900/50 px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpdateGroup}
            disabled={!isFormValid || isPending}
            className="flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-900/10 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? <ButtonSpinner /> : <Save size={16} />}
            Save changes
          </button>
        </div>
      </section>
    </div>
  );
}
