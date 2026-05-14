import React, { useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  ImagePlus,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import CameraCapture from "@/components/common/CameraCapture";
import { useGetAllUsers } from "@/api/authMutation";
import { useCreateGroup } from "@/api/groupMutation";
import { useAuth } from "@/context/AuthContext";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner, LoadingState } from "@/components/feedback/AppLoader";

const fullName = (user) => `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Unknown user";

export default function GroupCreateModal({ isOpen, onClose }) {
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [groupImage, setGroupImage] = useState(null);
  const [imageMenuOpen, setImageMenuOpen] = useState(false);
  const [takePicture, setTakePicture] = useState(false);
  const fileInputRef = useRef(null);
  const { authUser } = useAuth();
  const { data: contacts, isLoading: contactsLoading } = useGetAllUsers();
  const { mutateAsync: createGroup, isPending } = useCreateGroup();

  const selectedIds = useMemo(() => new Set(selectedMembers.map((member) => member._id)), [selectedMembers]);

  const filteredContacts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return (contacts?.data || [])
      .filter((contact) => contact._id !== authUser?._id)
      .filter((contact) => {
        if (!term) return true;
        return [contact.userName, contact.email, contact.firstName, contact.lastName]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));
      });
  }, [contacts, searchTerm, authUser?._id]);

  const resetForm = () => {
    setGroupName("");
    setGroupDescription("");
    setSelectedMembers([]);
    setSearchTerm("");
    setGroupImage(null);
    setImageMenuOpen(false);
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const handleMemberSelect = (contact) => {
    setSelectedMembers((members) =>
      members.some((member) => member._id === contact._id)
        ? members.filter((member) => member._id !== contact._id)
        : [...members, contact]
    );
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => setGroupImage(e.target.result);
    reader.readAsDataURL(file);
    event.target.value = "";
    setImageMenuOpen(false);
  };

  const handleCreateGroup = async () => {
    const name = groupName.trim();
    if (!name || selectedMembers.length === 0) return;

    try {
      await createGroup({
        name,
        description: groupDescription.trim(),
        members: selectedMembers.map((member) => member._id),
        image: groupImage,
      });
      setToast("success", "Group created successfully");
      handleClose();
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to create group");
    }
  };

  const isFormValid = groupName.trim().length >= 2 && selectedMembers.length > 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md">
      <div className="flex max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-950/95 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10">
        <aside className="hidden w-[38%] flex-col justify-between border-r border-white/10 bg-slate-900/70 p-6 lg:flex">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                <UsersRound size={23} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-100">New group</p>
                <p className="text-xs text-slate-500">Build a shared conversation room</p>
              </div>
            </div>

            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Sparkles size={14} />
              Group workspace
            </p>
            <h2 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-slate-50">
              Create a room people understand at a glance.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              Add a clear name, a useful description, a recognizable photo, and the first members who should be part of the conversation.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <ShieldCheck className="mb-3 text-emerald-300" size={20} />
              <p className="text-sm font-semibold text-slate-100">Admin controlled</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Only admins can add or remove members after creation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <Info className="mb-3 text-cyan-200" size={20} />
              <p className="text-sm font-semibold text-slate-100">Clear context</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Descriptions help members know what belongs in the group.</p>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-white/10 bg-slate-900/65 px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-50">Create group</h2>
              <p className="text-xs text-slate-500">{selectedMembers.length} member{selectedMembers.length === 1 ? "" : "s"} selected</p>
            </div>
            <button
              onClick={handleClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
              aria-label="Close create group modal"
            >
              <X size={18} />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <div className="grid gap-5 xl:grid-cols-[18rem_1fr]">
              <div className="space-y-4">
                <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-5 text-center">
                  <div className="relative mx-auto h-28 w-28">
                    <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white/10 bg-cyan-400/10 shadow-xl">
                      {groupImage ? (
                        <img src={groupImage} alt="Group preview" className="h-full w-full object-cover object-top" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-cyan-200">
                          <UsersRound size={42} />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageMenuOpen((open) => !open)}
                      className="absolute bottom-1 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-lg transition hover:bg-cyan-300"
                      aria-label="Change group image"
                    >
                      <Camera size={18} />
                    </button>

                    {imageMenuOpen && (
                      <div className="absolute left-1/2 top-full z-20 mt-3 w-48 -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/95 p-2 text-left shadow-2xl ring-1 ring-cyan-300/10">
                        <button
                          type="button"
                          onClick={() => {
                            setTakePicture(true);
                            setImageMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10"
                        >
                          <Camera size={17} className="text-cyan-200" />
                          Take photo
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-cyan-400/10"
                        >
                          <ImagePlus size={17} className="text-cyan-200" />
                          Upload image
                        </button>
                      </div>
                    )}
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <p className="mt-4 text-sm font-semibold text-slate-100">Group photo</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Use an image members can quickly recognize.</p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Name</span>
                    <span>{groupName.length}/50</span>
                  </div>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(event) => setGroupName(event.target.value)}
                    placeholder="e.g. Product Team"
                    className="mt-2 w-full rounded-2xl border border-slate-700/80 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                    maxLength={50}
                    autoFocus
                  />
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Description</span>
                    <span>{groupDescription.length}/200</span>
                  </div>
                  <textarea
                    value={groupDescription}
                    onChange={(event) => setGroupDescription(event.target.value)}
                    placeholder="What should people use this group for?"
                    rows={4}
                    className="mt-2 w-full resize-none rounded-2xl border border-slate-700/80 bg-slate-950/60 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                    maxLength={200}
                  />
                </div>
              </div>

              <div className="min-w-0 rounded-3xl border border-white/10 bg-slate-900/55 p-4">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">Add members</p>
                    <p className="mt-1 text-xs text-slate-500">Choose the first people to join this group.</p>
                  </div>
                  <span className="rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                    {selectedMembers.length} selected
                  </span>
                </div>

                <div className="relative mb-4">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search contacts"
                    className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/60 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>

                {selectedMembers.length > 0 && (
                  <div className="mb-4 rounded-2xl border border-cyan-300/15 bg-cyan-400/10 p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold text-cyan-100">Selected members</p>
                      <button type="button" onClick={() => setSelectedMembers([])} className="text-xs font-semibold text-slate-400 transition hover:text-slate-100">
                        Clear
                      </button>
                    </div>
                    <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto">
                      {selectedMembers.map((member) => (
                        <button
                          key={member._id}
                          type="button"
                          onClick={() => handleMemberSelect(member)}
                          className="flex max-w-full items-center gap-2 rounded-full border border-cyan-300/20 bg-slate-950/65 py-1 pl-1 pr-2 text-xs text-slate-100 transition hover:bg-slate-900"
                        >
                          <img src={member.profileImage} alt={fullName(member)} className="h-7 w-7 rounded-full object-cover object-top" />
                          <span className="truncate">{fullName(member)}</span>
                          <X size={13} className="text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="max-h-[25rem] space-y-2 overflow-y-auto pr-1">
                  {contactsLoading ? (
                    <LoadingState title="Loading contacts" description="Finding people for your group." minHeight="min-h-40" compact />
                  ) : filteredContacts.length > 0 ? (
                    filteredContacts.map((contact) => {
                      const isSelected = selectedIds.has(contact._id);
                      return (
                        <button
                          key={contact._id}
                          type="button"
                          onClick={() => handleMemberSelect(contact)}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                            isSelected
                              ? "border-cyan-300/35 bg-cyan-400/10"
                              : "border-white/10 bg-slate-950/45 hover:border-cyan-300/25 hover:bg-slate-950/75"
                          }`}
                        >
                          <img src={contact.profileImage} alt={fullName(contact)} className="h-11 w-11 rounded-2xl object-cover object-top" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-100">{fullName(contact)}</span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">@{contact.userName} · {contact.email}</span>
                          </span>
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${isSelected ? "border-cyan-300 bg-cyan-400 text-slate-950" : "border-slate-600 text-slate-500"}`}>
                            {isSelected ? <Check size={16} /> : <UserPlus size={15} />}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="rounded-3xl border border-white/10 bg-slate-950/45 p-8 text-center">
                      <UsersRound className="mx-auto mb-3 text-slate-500" size={34} />
                      <p className="text-sm font-semibold text-slate-200">No contacts found</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Try searching by name, username, or email.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <footer className="flex flex-col gap-3 border-t border-white/10 bg-slate-900/65 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              You will become the group admin.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-2xl border border-white/10 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateGroup}
                disabled={!isFormValid || isPending}
                className="flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? <ButtonSpinner /> : <UsersRound size={17} />}
                {isPending ? "Creating..." : "Create group"}
              </button>
            </div>
          </footer>
        </section>
      </div>

      {takePicture && <CameraCapture setTakePicture={setTakePicture} setFile={setGroupImage} />}
    </div>
  );
}
