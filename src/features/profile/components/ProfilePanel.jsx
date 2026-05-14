import React, { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, KeyRound, Pencil } from "lucide-react";
import CameraCapture from "@/components/common/CameraCapture";
import CircularProgressBar from "@/components/feedback/CircularProgressBar";
import { CompletedSign } from "@/components/feedback/CompletedSign";
import EditProfileModal from "@/features/profile/components/EditProfileModal";
import ChangePasswordModal from "@/features/profile/components/ChangePasswordModal";
import ImagePreviewModal from "@/components/common/ImagePreviewModal";
import {
  ProfileDetails,
  ProfileHero,
  ProfileMediaSection,
  formatJoinedDate,
} from "@/components/common/ProfileInfoLayout";
import { useAuth } from "@/context/AuthContext";
import { useGetUserMedia, useUploadProfileImage } from "@/api/authMutation";

const ProfilePanel = ({ isCompleted, setIsCompleted }) => {
  const [file, setFile] = useState("");
  const [pictureChangeMode, setPictureChangeMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [takePicture, setTakePicture] = useState(false);
  const [viewProfilePicture, setViewProfilePicture] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const { authUser: currentUser } = useAuth();
  const { mutateAsync: uploadImage } = useUploadProfileImage();
  const { data: mediaMessages = [] } = useGetUserMedia();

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
      await uploadImage({ file });
      setFile("");
    } catch {
      setIsUploading(false);
    }
  };

  const imageControl = (
    <div ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setPictureChangeMode((open) => !open)}
        className="absolute bottom-2 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-lg transition hover:bg-cyan-300"
        aria-label="Change profile photo"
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
  );

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-50">Your Profile</h1>
            <p className="text-xs text-slate-400">Identity, contact details and shared files</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 text-slate-950 transition hover:bg-cyan-300"
              aria-label="Edit profile"
              title="Edit profile"
            >
              <Pencil size={17} />
            </button>
          </div>
        </div>

        <ProfileHero
          image={currentUser?.profileImage}
          title={`${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || currentUser?.userName}
          subtitle={`@${currentUser?.userName || "user"}`}
          status={currentUser?.statusMessage || currentUser?.bio || "Available"}
          meta={`Joined ${formatJoinedDate(currentUser?.createdAt)}`}
          onImageClick={() => setViewProfilePicture(true)}
          imageControl={imageControl}
        />

        <ProfileDetails user={currentUser} />
        <button
          type="button"
          onClick={() => setChangePasswordOpen(true)}
          className="group flex w-full gap-4 rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-left shadow-xl shadow-slate-950/20 ring-1 ring-cyan-300/5 transition hover:border-cyan-300/30 hover:bg-slate-900/95"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/25 transition group-hover:bg-cyan-300">
            <KeyRound size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-slate-50">Update Password</span>
            <span className="mt-1 block text-xs leading-5 text-slate-400">
              Change your password and keep your account safe.
            </span>
          </span>
        </button>
        <ProfileMediaSection messages={mediaMessages} title="Your media, docs and links" />
      </div>

      {takePicture && <CameraCapture setTakePicture={setTakePicture} setFile={setFile} />}
      {viewProfilePicture && (
        <ImagePreviewModal setViewProfilePicture={setViewProfilePicture} currentUser={currentUser} />
      )}
      {editMode && <EditProfileModal currentUser={currentUser} setEditMode={setEditMode} />}
      <ChangePasswordModal isOpen={changePasswordOpen} onClose={() => setChangePasswordOpen(false)} />
    </div>
  );
};

export default ProfilePanel;
