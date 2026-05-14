import React, { useState } from "react";
import ImagePreviewModal from "@/components/common/ImagePreviewModal";
import {
  ProfileDetails,
  ProfileHero,
  ProfileMediaSection,
  formatJoinedDate,
} from "@/components/common/ProfileInfoLayout";
import { MessageSquare, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useGetMessageHistory } from "@/api/messageMutation";

const MemberProfilePanel = ({
  currentMember: user,
  showChat,
  setCurrentPosition,
  closeRightSidebar,
}) => {
  const [viewProfilePicture, setViewProfilePicture] = useState(false);
  const { handleCurrentChat, handleGroupMode } = useAuth();
  const { data: messageHistory = [] } = useGetMessageHistory(user?._id);

  const message = () => {
    if (!user) return;
    handleGroupMode(false);
    handleCurrentChat(user);
    setCurrentPosition?.("Contacts");
    closeRightSidebar?.();
    showChat?.();
  };

  if (!user) return null;

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mx-auto max-w-xl space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">User Information</h1>
          <p className="text-xs text-slate-400">Profile, contact details and shared files</p>
        </div>

        <ProfileHero
          image={user.profileImage}
          title={`${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName}
          subtitle={`@${user.userName}`}
          status={user.statusMessage || user.bio || "Available"}
          meta={`Joined ${formatJoinedDate(user.createdAt)}`}
          onImageClick={() => setViewProfilePicture(true)}
          action={
            <button
              type="button"
              onClick={message}
              className="flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-300"
            >
              <MessageSquare size={16} />
              Message
            </button>
          }
        />

        <ProfileDetails user={user} />
        <ProfileMediaSection messages={messageHistory} />

        <section className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
          <button type="button" className="flex w-full items-center gap-3 text-sm font-semibold text-slate-200">
            <Star size={18} className="text-cyan-200" />
            Starred messages
          </button>
        </section>
      </div>

      {viewProfilePicture && (
        <ImagePreviewModal setViewProfilePicture={setViewProfilePicture} currentUser={user} />
      )}
    </div>
  );
};

export default MemberProfilePanel;
