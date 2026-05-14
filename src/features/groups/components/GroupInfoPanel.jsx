import React, { useEffect, useMemo, useRef, useState } from "react";
import { Camera, ImagePlus, Pencil, Search, Trash2 } from "lucide-react";
import groupImg from "@/assets/groupImage.png";
import CameraCapture from "@/components/common/CameraCapture";
import CircularProgressBar from "@/components/feedback/CircularProgressBar";
import { CompletedSign } from "@/components/feedback/CompletedSign";
import ImagePreviewModal from "@/components/common/ImagePreviewModal";
import { LoadingState } from "@/components/feedback/AppLoader";
import {
  GroupDetails,
  ProfileHero,
  ProfileMediaSection,
} from "@/components/common/ProfileInfoLayout";
import { useGetMembers, useGetMessageHistory } from "@/api/groupMutation";
import http from "@/api/http";
import GroupEditModal from "@/features/groups/components/GroupEditModal";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import DeleteMemberModal from "@/features/groups/components/DeleteMemberModal";

const GroupInfoPanel = ({
  currentGroup,
  currentUser,
  isCompleted,
  setIsCompleted,
  setCurrentPosition,
  setCurrentMember,
  onlineUsers,
}) => {
  const [file, setFile] = useState("");
  const [pictureChangeMode, setPictureChangeMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [takePicture, setTakePicture] = useState(false);
  const [viewProfilePicture, setViewProfilePicture] = useState(false);
  const [groupEditMode, setGroupEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [memberToDelete, setMemberToDelete] = useState(null);
  const { handleCurrentChat } = useAuth();
  const { data, isLoading } = useGetMembers(currentGroup?._id);
  const { data: messageHistory = [] } = useGetMessageHistory(currentGroup?._id);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const availableMembers = useMemo(() => {
    return data?.members?.filter((info) =>
      info?.member?.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      info?.member?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      info?.member?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      info?.member?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const sortedMembers = useMemo(() => {
    return [...(availableMembers || [])].sort((a, b) => {
      if (a.member._id === currentGroup?.admin?._id) return -1;
      if (b.member._id === currentGroup?.admin?._id) return 1;
      return 0;
    });
  }, [availableMembers, currentGroup]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setPictureChangeMode(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (file) uploadFile();
  }, [file]);

  const getFile = (event) => {
    const nextFile = event.target.files?.[0];
    if (!nextFile) return;
    const reader = new FileReader();
    reader.onload = () => setFile(reader.result);
    reader.readAsDataURL(nextFile);
    event.target.value = "";
    setPictureChangeMode(false);
  };

  const uploadFile = async () => {
    try {
      setIsUploading(true);
      const response = await http.post("/group/upload", { file, id: currentGroup?._id });
      if (response.data.success) {
        handleCurrentChat(response.data.group);
        queryClient.invalidateQueries(["groups"]);
        setFile("");
      }
    } catch {
      setIsUploading(false);
    }
  };

  const viewMemberDetails = (member) => {
    if (String(currentUser?._id) === String(member?._id)) return;
    setCurrentMember(member);
    setCurrentPosition("User Information");
  };

  const isMemberOnline = (memberId) =>
    String(memberId) === String(currentUser?._id) || onlineUsers?.includes(String(memberId));

  const createdPeriod = useMemo(() => {
    if (!currentGroup?.createdAt) return { date: "N/A" };
    const dateObj = new Date(currentGroup.createdAt);
    return {
      date: dateObj.toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" }),
    };
  }, [currentGroup]);

  const isAdmin = currentUser._id === currentGroup?.admin?._id;

  const imageControl = isAdmin ? (
    <div ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setPictureChangeMode((open) => !open)}
        className="absolute bottom-2 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-lg transition hover:bg-cyan-300"
        aria-label="Change group photo"
      >
        <Camera size={18} />
      </button>
      {isUploading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60">
          {isCompleted ? (
            <CompletedSign setIsUploading={setIsUploading} setIsCompleted={setIsCompleted} />
          ) : (
            <CircularProgressBar setIsCompleted={setIsCompleted} isuploading={isUploading} />
          )}
        </div>
      )}
      <div
        className={`absolute left-1/2 top-full z-20 mt-3 w-48 -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/95 p-2 text-left text-slate-100 shadow-2xl ring-1 ring-cyan-300/10 transition ${
          pictureChangeMode ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setTakePicture(true);
            setPictureChangeMode(false);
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
        <input ref={fileInputRef} type="file" onChange={getFile} className="hidden" accept="image/*" />
      </div>
    </div>
  ) : null;

  return (
    <div className="h-full overflow-y-auto p-4">
      <DeleteMemberModal
        isOpen={!!memberToDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setMemberToDelete(null);
        }}
        onCancel={() => setMemberToDelete(null)}
        memberToDelete={memberToDelete}
        currentGroup={currentGroup}
      />

      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-50">Group Information</h1>
            <p className="text-xs text-slate-400">Members, shared files and group settings</p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setGroupEditMode(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 text-slate-950 transition hover:bg-cyan-300"
              aria-label="Edit group"
            >
              <Pencil size={17} />
            </button>
          )}
        </div>

        <ProfileHero
          image={currentGroup?.profileImage}
          title={currentGroup?.name}
          subtitle={`${sortedMembers.length || 0} members`}
          status={currentGroup?.description || "No group description yet"}
          meta={`Created ${createdPeriod.date}`}
          onImageClick={() => setViewProfilePicture(true)}
          imageControl={imageControl}
        />

        <GroupDetails group={currentGroup} createdPeriod={createdPeriod} memberCount={sortedMembers.length} />
        <ProfileMediaSection messages={messageHistory} />

        <section className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Group members</h3>
              <p className="text-xs text-slate-400">{sortedMembers.length || 0} people in this room</p>
            </div>
          </div>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search members"
              className="w-full rounded-xl border border-white/10 bg-slate-950/45 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          {isLoading ? (
            <LoadingState title="Loading members" description="Refreshing group people." minHeight="min-h-36" compact />
          ) : (
            <div className="space-y-2">
              {sortedMembers.map((info) => {
                const member = info.member;
                const memberIsCurrentUser = String(member?._id) === String(currentUser?._id);
                const memberIsAdmin = String(member?._id) === String(currentGroup?.admin?._id);
                const online = isMemberOnline(member?._id);

                return (
                  <div key={member._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/50 p-3">
                    <button
                      type="button"
                      onClick={() => viewMemberDetails(member)}
                      disabled={memberIsCurrentUser}
                      className="relative h-11 w-11 shrink-0 disabled:cursor-default"
                      aria-label={memberIsCurrentUser ? "Your profile" : `View ${member.userName}`}
                    >
                      <img src={member.profileImage} alt={member.userName} className="h-full w-full rounded-full object-cover object-top" />
                      <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border border-slate-900 ${online ? "bg-emerald-400" : "bg-slate-500"}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => viewMemberDetails(member)}
                      disabled={memberIsCurrentUser}
                      className="min-w-0 flex-1 text-left disabled:cursor-default"
                    >
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-100">{memberIsCurrentUser ? "You" : member.userName}</p>
                        {memberIsAdmin && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-200">admin</span>}
                      </div>
                      <p className="truncate text-xs text-slate-400">{member.email}</p>
                    </button>
                    {isAdmin && !memberIsAdmin && !memberIsCurrentUser && (
                      <button
                        type="button"
                        onClick={() => setMemberToDelete(member)}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-red-300 transition hover:bg-red-500/15"
                        aria-label={`Remove ${member.userName}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {takePicture && <CameraCapture setTakePicture={setTakePicture} setFile={setFile} />}
      {viewProfilePicture && (
        <ImagePreviewModal setViewProfilePicture={setViewProfilePicture} profile={groupImg} currentUser={currentGroup} />
      )}
      <GroupEditModal group={currentGroup} isOpen={groupEditMode} onClose={() => setGroupEditMode(false)} />
    </div>
  );
};

export default GroupInfoPanel;
