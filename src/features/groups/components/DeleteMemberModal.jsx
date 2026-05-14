import { Button, Modal, ModalBody, ModalContent, ModalFooter } from "@heroui/react";
import { AlertTriangle, Check, ShieldAlert, UserMinus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDeleteMember } from "@/api/groupMutation";
import { setToast } from "@/components/toast/toastUtils";
import { useAuth } from "@/context/AuthContext";
import socket from "@/main";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const memberName = (member) =>
  `${member?.firstName || ""} ${member?.lastName || ""}`.trim() || member?.userName || "this member";

export default function DeleteMemberModal({
  onCancel,
  isOpen,
  onOpenChange,
  memberToDelete,
  currentGroup
}) {
  const { mutateAsync: deleteMember, isPending } = useDeleteMember();
  const { authUser } = useAuth();
  const [isDeleted, setIsDeleted] = useState(false);

  useEffect(() => {
    if (!isOpen) setIsDeleted(false);
  }, [isOpen]);

  const handleDeleteMember = async () => {
    if (!memberToDelete || !currentGroup) return;
    
    try {
      const result = await deleteMember({ 
        groupId: currentGroup._id, 
        memberId: memberToDelete._id 
      });
      
      if (result?.status) {
        setToast("success", result?.data?.message || `${memberToDelete.userName} removed successfully`);
        socket.emit("message-action", {
          type: "group",
          from: authUser?._id,
          groupId: currentGroup?._id,
          affectedMemberIds: result?.data?.affectedMemberIds || [memberToDelete._id],
        });
        setIsDeleted(true);

        setTimeout(() => {
          onOpenChange(false);
          setIsDeleted(false);
        }, 1500);
      }
    } catch (error) {
      setToast("error", error.message || "Failed to delete member");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="center"
      backdrop="blur"
      classNames={{
        backdrop: "bg-slate-950/70 backdrop-blur-md",
        base: "border border-slate-700/80 bg-slate-950/95 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10",
        closeButton: "text-slate-400 hover:bg-white/10 hover:text-slate-100",
      }}
    >
      <ModalContent className="overflow-hidden rounded-3xl">
        <div className="relative border-b border-white/10 bg-slate-900/70 px-5 py-4">
          <button
            onClick={onCancel}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
            aria-label="Close remove member modal"
          >
            <X size={17} />
          </button>

          <div className="flex items-start gap-3 pr-9">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-200">
              {isDeleted ? <Check size={22} /> : <UserMinus size={22} />}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-200/80">
                Member access
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-50">
                {isDeleted ? "Member removed" : `Remove ${memberName(memberToDelete)}?`}
              </h2>
            </div>
          </div>
        </div>

        <ModalBody className="px-5 py-5">
          {isDeleted ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald-300/15 bg-emerald-400/10 px-4 py-7 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-200">
                <Check size={28} />
              </div>
              <p className="text-sm font-semibold text-slate-100">
                {memberName(memberToDelete)} has been removed from the group.
              </p>
              <p className="mt-1 text-xs text-slate-400">Closing this window now.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-slate-900/60 p-3">
                <img
                  src={memberToDelete?.profileImage}
                  alt={memberName(memberToDelete)}
                  className="h-12 w-12 rounded-2xl object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-100">{memberName(memberToDelete)}</p>
                  <p className="truncate text-xs text-slate-500">@{memberToDelete?.userName}</p>
                </div>
              </div>

              <div className="mt-4 rounded-3xl border border-amber-300/15 bg-amber-400/10 p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="mt-0.5 shrink-0 text-amber-200" size={19} />
                  <div>
                    <p className="text-sm font-semibold text-amber-100">This changes group access</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      The member will no longer be able to participate in this group or receive future group messages.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex gap-3 rounded-3xl border border-rose-300/15 bg-rose-500/10 p-4">
                <ShieldAlert className="mt-0.5 shrink-0 text-rose-200" size={19} />
                <p className="text-xs leading-5 text-slate-400">
                  They can only return if an admin adds them again.
                </p>
              </div>
            </>
          )}
        </ModalBody>
        
        {!isDeleted && (
          <ModalFooter className="border-t border-white/10 bg-slate-900/60 px-5 py-4">
            <Button 
              onPress={onCancel}
              className="rounded-2xl border border-white/10 bg-slate-900 px-5 py-2 font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button 
              className="rounded-2xl bg-rose-500 px-5 py-2 font-semibold text-white shadow-lg shadow-rose-950/25 transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-70"
              onPress={handleDeleteMember}
              disabled={isPending}
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <ButtonSpinner /> 
                  Removing...
                </span>
              ) : (
                "Remove member"
              )}
            </Button>
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
