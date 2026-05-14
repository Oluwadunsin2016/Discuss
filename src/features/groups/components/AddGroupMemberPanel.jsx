import React, { useMemo, useState } from "react";
import { Check, Search, ShieldCheck, UserPlus, UsersRound, X } from "lucide-react";
import { setToast } from "@/components/toast/toastUtils";
import { useAddMembers, useGetMembers } from "@/api/groupMutation.js";
import { useGetAllUsers } from "@/api/authMutation.js";
import { useAuth } from "@/context/AuthContext";
import socket from "@/main";
import { ButtonSpinner, LoadingState } from "@/components/feedback/AppLoader";

const fullName = (user) => `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Unknown user";

const AddGroupMember = ({ currentGroup, onlineUsers }) => {
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { data: users, isLoading: usersLoading } = useGetAllUsers();
  const { authUser } = useAuth();
  const { data, isLoading: membersLoading } = useGetMembers(currentGroup?._id);
  const { mutateAsync: addMember, isPending: addingMember } = useAddMembers();

  const currentMemberIds = useMemo(() => new Set((data?.members || []).map((info) => info?.member?._id)), [data]);

  const availableContacts = useMemo(() => {
    const contacts = users?.data || [];
    return contacts.filter((user) => !currentMemberIds.has(user._id));
  }, [users, currentMemberIds]);

  const filteredContacts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return availableContacts;

    return availableContacts.filter((contact) =>
      [contact.userName, contact.email, contact.firstName, contact.lastName]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [availableContacts, searchTerm]);

  const selectedIds = useMemo(() => new Set(selectedMembers.map((member) => member._id)), [selectedMembers]);
  const isLoading = usersLoading || membersLoading;

  const handleMemberSelect = (contact) => {
    setSelectedMembers((members) =>
      members.some((member) => member._id === contact._id)
        ? members.filter((member) => member._id !== contact._id)
        : [...members, contact]
    );
  };

  const handleAddMember = async () => {
    if (!selectedMembers.length) return;

    const payload = {
      memberIds: selectedMembers.map((member) => member._id),
      groupId: currentGroup._id,
    };

    try {
      const { data: response } = await addMember(payload);
      setToast("success", response.message || "Members added successfully");
      socket.emit("message-action", {
        type: "group",
        from: authUser?._id,
        groupId: currentGroup?._id,
        affectedMemberIds: response.affectedMemberIds || payload.memberIds,
      });
      setSelectedMembers([]);
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Error adding members");
    }
  };

  return (
    <div className="h-full min-h-[90vh] overflow-y-auto px-4 py-5 text-slate-100">
      <div className="mb-5 rounded-3xl border border-white/10 bg-slate-950/55 p-4 shadow-xl ring-1 ring-cyan-300/10">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
            <UserPlus size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-100">Add group members</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Invite contacts who are not already in {currentGroup?.name || "this group"}.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
            <p className="text-lg font-semibold text-slate-50">{availableContacts.length}</p>
            <p className="text-xs text-slate-500">Available contacts</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
            <p className="text-lg font-semibold text-cyan-200">{selectedMembers.length}</p>
            <p className="text-xs text-slate-500">Selected</p>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-10 -mx-4 bg-slate-950/80 px-4 pb-4 pt-1 backdrop-blur-xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, username, or email"
            className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/80 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>
      </div>

      {selectedMembers.length > 0 && (
        <div className="mb-5 rounded-3xl border border-cyan-300/15 bg-cyan-400/10 p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-cyan-100">Selected ({selectedMembers.length})</p>
            <button onClick={() => setSelectedMembers([])} className="text-xs font-semibold text-slate-400 transition hover:text-slate-100">
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedMembers.map((member) => (
              <button
                key={member._id}
                onClick={() => handleMemberSelect(member)}
                className="flex max-w-full items-center gap-2 rounded-full border border-cyan-300/20 bg-slate-950/65 py-1 pl-1 pr-2 text-xs text-slate-100 transition hover:bg-slate-900"
              >
                <img src={member.profileImage} alt={fullName(member)} className="h-7 w-7 rounded-full object-cover object-top" />
                <span className="truncate">{fullName(member)}</span>
                <X size={13} className="text-slate-400" />
              </button>
            ))}
          </div>
          <button
            disabled={addingMember}
            onClick={handleAddMember}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {addingMember ? <ButtonSpinner /> : <UserPlus size={17} />}
            {addingMember ? "Adding members..." : `Add ${selectedMembers.length} member${selectedMembers.length > 1 ? "s" : ""}`}
          </button>
        </div>
      )}

      {isLoading ? (
        <LoadingState title="Loading contacts" description="Checking who can be added." compact />
      ) : (
        <div className="space-y-3">
          {filteredContacts.map((contact) => {
            const isSelected = selectedIds.has(contact._id);
            const isOnline = onlineUsers?.includes(contact._id);

            return (
              <button
                key={contact._id}
                onClick={() => handleMemberSelect(contact)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? "border-cyan-300/35 bg-cyan-400/10"
                    : "border-white/10 bg-slate-900/55 hover:border-cyan-300/25 hover:bg-slate-900/85"
                }`}
              >
                <span className="relative shrink-0">
                  <img src={contact.profileImage} alt={fullName(contact)} className="h-12 w-12 rounded-2xl object-cover object-top" />
                  <span className={`absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-900 ${isOnline ? "bg-emerald-400" : "bg-slate-500"}`} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-100">{fullName(contact)}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">@{contact.userName} · {contact.email}</span>
                </span>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${isSelected ? "border-cyan-300 bg-cyan-400 text-slate-950" : "border-slate-600 text-slate-500"}`}>
                  {isSelected && <Check size={16} />}
                </span>
              </button>
            );
          })}

          {filteredContacts.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-8 text-center">
              <UsersRound className="mx-auto mb-3 text-slate-500" size={34} />
              <p className="text-sm font-semibold text-slate-200">No contacts found</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Everyone may already be in the group, or your search did not match a contact.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 rounded-3xl border border-white/10 bg-slate-900/45 p-4">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 shrink-0 text-emerald-300" size={18} />
          <p className="text-xs leading-5 text-slate-400">
            New members will be able to see future messages and participate in group conversations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddGroupMember;
