import React, { useMemo, useState } from "react";
import { Check, Forward, Search, UsersRound, X } from "lucide-react";
import { useGetAllUsers } from "@/api/authMutation";
import { useGetGroups } from "@/api/groupMutation";
import { useForwardMessage } from "@/api/messageMutation";
import { useForwardGroupMessage } from "@/api/groupMutation";
import { useAuth } from "@/context/AuthContext";
import { ButtonSpinner, LoadingState } from "@/components/feedback/AppLoader";
import { setToast } from "@/components/toast/toastUtils";
import socket from "@/main";

const displayName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Unknown user";

const messagePreview = (message) => {
  if (!message) return "";
  if (message.deletedForEveryone) return "This message was deleted";
  return message.content || message.attachments?.[0]?.name || "Attachment";
};

const selectableText = (item) =>
  [item?.name, item?.userName, item?.firstName, item?.lastName, item?.email]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const DestinationRow = ({ image, title, subtitle, selected, onToggle, disabled = false }) => (
  <button
    type="button"
    onClick={onToggle}
    disabled={disabled}
    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
      selected
        ? "border-cyan-300/50 bg-cyan-400/10"
        : "border-white/10 bg-slate-900/55 hover:border-cyan-300/25 hover:bg-slate-900/85"
    } disabled:cursor-not-allowed disabled:opacity-50`}
  >
    <img src={image} alt={title} className="h-10 w-10 rounded-2xl object-cover object-top" />
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-slate-100">{title}</span>
      <span className="block truncate text-xs text-slate-500">{subtitle}</span>
    </span>
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
        selected ? "border-cyan-300 bg-cyan-300 text-slate-950" : "border-slate-600 text-transparent"
      }`}
    >
      <Check size={14} />
    </span>
  </button>
);

const ForwardMessageModal = ({ isOpen, message, source = "private", onClose }) => {
  const { authUser } = useAuth();
  const { data: usersResponse, isLoading: usersLoading } = useGetAllUsers();
  const { data: groupsResponse, isLoading: groupsLoading } = useGetGroups();
  const { mutateAsync: forwardPrivateMessage, isPending: isForwardingPrivate } = useForwardMessage();
  const { mutateAsync: forwardGroupMessage, isPending: isForwardingGroup } = useForwardGroupMessage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPrivateIds, setSelectedPrivateIds] = useState([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);

  const users = useMemo(() => usersResponse?.data || [], [usersResponse]);
  const groups = useMemo(() => groupsResponse?.groups || [], [groupsResponse]);
  const isForwarding = isForwardingPrivate || isForwardingGroup;
  const isLoading = usersLoading || groupsLoading;
  const selectedCount = selectedPrivateIds.length + selectedGroupIds.length;

  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return users
      .filter((user) => String(user?._id) !== String(authUser?._id))
      .filter((user) => !term || selectableText(user).includes(term));
  }, [users, searchTerm, authUser?._id]);

  const filteredGroups = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return groups.filter((group) => !term || selectableText(group).includes(term));
  }, [groups, searchTerm]);

  if (!isOpen || !message) return null;

  const toggleSelection = (id, setter) => {
    setter((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const close = () => {
    if (isForwarding) return;
    setSearchTerm("");
    setSelectedPrivateIds([]);
    setSelectedGroupIds([]);
    onClose?.();
  };

  const submit = async () => {
    if (!selectedCount) {
      setToast("error", "Select at least one chat to forward to");
      return;
    }

    try {
      const payload = {
        messageId: message._id,
        privateUserIds: selectedPrivateIds,
        groupIds: selectedGroupIds,
      };

      if (source === "group") {
        await forwardGroupMessage(payload);
      } else {
        await forwardPrivateMessage(payload);
      }

      selectedPrivateIds.forEach((to) => {
        socket.emit("message-action", {
          type: "private",
          from: authUser?._id,
          to,
        });
      });
      selectedGroupIds.forEach((groupId) => {
        socket.emit("message-action", {
          type: "group",
          from: authUser?._id,
          groupId,
        });
      });

      setToast("success", "Message forwarded");
      close();
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to forward message");
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/75 px-4 py-6 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-base font-semibold text-slate-50">
              <Forward size={18} className="text-cyan-200" />
              Forward message
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">{messagePreview(message)}</p>
          </div>
          <button type="button" onClick={close} className="icon-button h-9 w-9" aria-label="Close forward modal">
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-white/10 p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search chats, contacts, or groups"
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/80 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </div>

        {isLoading ? (
          <LoadingState title="Loading destinations" description="Finding your chats and groups." compact />
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Contacts</p>
              <div className="space-y-2">
                {filteredUsers.map((user) => (
                  <DestinationRow
                    key={user._id}
                    image={user.profileImage}
                    title={displayName(user)}
                    subtitle={`@${user.userName}`}
                    selected={selectedPrivateIds.includes(user._id)}
                    onToggle={() => toggleSelection(user._id, setSelectedPrivateIds)}
                  />
                ))}
                {filteredUsers.length === 0 && <p className="rounded-2xl border border-white/10 bg-slate-900/45 p-4 text-center text-xs text-slate-500">No contacts found</p>}
              </div>
            </section>

            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Groups</p>
              <div className="space-y-2">
                {filteredGroups.map((group) => (
                  <DestinationRow
                    key={group._id}
                    image={group.profileImage}
                    title={group.name}
                    subtitle={group.description || "Group conversation"}
                    selected={selectedGroupIds.includes(group._id)}
                    onToggle={() => toggleSelection(group._id, setSelectedGroupIds)}
                  />
                ))}
                {filteredGroups.length === 0 && (
                  <div className="rounded-2xl border border-white/10 bg-slate-900/45 p-5 text-center">
                    <UsersRound className="mx-auto mb-2 text-slate-600" size={28} />
                    <p className="text-xs text-slate-500">No groups found</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-white/10 p-4">
          <p className="text-xs text-slate-500">{selectedCount} selected</p>
          <button
            type="button"
            onClick={submit}
            disabled={isForwarding || !selectedCount}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isForwarding ? <ButtonSpinner /> : <Forward size={16} />}
            Forward
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForwardMessageModal;
