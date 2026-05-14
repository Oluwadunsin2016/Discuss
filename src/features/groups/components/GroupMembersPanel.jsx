import React, { useCallback, useMemo, useState } from "react";
import { Crown, Search, ShieldCheck, Trash2, UserRound, UsersRound } from "lucide-react";
import { useGetMembers } from "@/api/groupMutation";
import DeleteMemberModal from "@/features/groups/components/DeleteMemberModal";
import { LoadingState } from "@/components/feedback/AppLoader";

const fullName = (user) => `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Unknown user";

const GroupMembers = ({
  currentGroup,
  setCurrentPosition,
  setCurrentMember,
  currentUser,
  onlineUsers,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [memberToDelete, setMemberToDelete] = useState(null);
  const { data, isLoading } = useGetMembers(currentGroup?._id);

  const members = useMemo(() => data?.members || [], [data]);
  const isAdmin = currentUser?._id === currentGroup?.admin?._id;

  const filteredMembers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const filtered = members.filter((info) => {
      const member = info?.member;
      if (!term) return true;
      return [member?.userName, member?.email, member?.firstName, member?.lastName]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));
    });

    return [...filtered].sort((a, b) => {
      const aMember = a.member;
      const bMember = b.member;
      if (aMember?._id === currentGroup?.admin?._id) return -1;
      if (bMember?._id === currentGroup?.admin?._id) return 1;
      if (aMember?._id === currentUser?._id) return -1;
      if (bMember?._id === currentUser?._id) return 1;
      return fullName(aMember).localeCompare(fullName(bMember));
    });
  }, [members, searchTerm, currentGroup?.admin?._id, currentUser?._id]);

  const isMemberOnline = useCallback(
    (memberId) =>
      String(memberId) === String(currentUser?._id) || onlineUsers?.includes(String(memberId)),
    [currentUser?._id, onlineUsers]
  );

  const onlineCount = useMemo(
    () => members.filter((info) => isMemberOnline(info?.member?._id)).length,
    [members, isMemberOnline]
  );

  const viewMemberDetails = (member) => {
    if (!member || currentUser?._id === member._id) return;
    setCurrentMember(member);
    setCurrentPosition("User Information");
  };

  return (
    <div className="h-full min-h-[90vh] overflow-y-auto px-4 py-5 text-slate-100">
      <DeleteMemberModal
        isOpen={!!memberToDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setMemberToDelete(null);
        }}
        onCancel={() => setMemberToDelete(null)}
        memberToDelete={memberToDelete}
        currentGroup={currentGroup}
      />

      <div className="mb-5 rounded-3xl border border-white/10 bg-slate-950/55 p-4 shadow-xl ring-1 ring-cyan-300/10">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-200">
            <UsersRound size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-100">Group members</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              View participants, check online presence, and manage membership.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
            <p className="text-lg font-semibold text-slate-50">{members.length}</p>
            <p className="text-[11px] text-slate-500">Members</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
            <p className="text-lg font-semibold text-emerald-200">{onlineCount}</p>
            <p className="text-[11px] text-slate-500">Online</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
            <p className="text-lg font-semibold text-amber-200">1</p>
            <p className="text-[11px] text-slate-500">Admin</p>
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
            placeholder="Search group members"
            className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/80 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState title="Loading members" description="Preparing the group member list." compact />
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((info) => {
            const member = info.member;
            const memberIsAdmin = String(member?._id) === String(currentGroup?.admin?._id);
            const memberIsCurrentUser = String(member?._id) === String(currentUser?._id);
            const isOnline = isMemberOnline(member?._id);
            const canRemove = isAdmin && !memberIsAdmin && !memberIsCurrentUser;

            return (
              <div
                key={member._id}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-3 transition hover:border-cyan-300/20 hover:bg-slate-900/85"
              >
                <button
                  onClick={() => viewMemberDetails(member)}
                  disabled={memberIsCurrentUser}
                  className="relative shrink-0 disabled:cursor-default"
                  aria-label={`View ${fullName(member)}`}
                >
                  <img src={member.profileImage} alt={fullName(member)} className="h-12 w-12 rounded-2xl object-cover object-top" />
                  <span className={`absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-900 ${isOnline ? "bg-emerald-400" : "bg-slate-500"}`} />
                </button>

                <button
                  onClick={() => viewMemberDetails(member)}
                  disabled={memberIsCurrentUser}
                  className="min-w-0 flex-1 text-left disabled:cursor-default"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm font-semibold text-slate-100">
                      {memberIsCurrentUser ? "You" : fullName(member)}
                    </span>
                    {memberIsAdmin && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                        <Crown size={12} />
                        Admin
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">
                    @{member.userName} · {isOnline ? "Online" : "Offline"}
                  </span>
                </button>

                {canRemove ? (
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      setMemberToDelete(member);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-300/15 bg-rose-500/10 text-rose-200 transition hover:bg-rose-500/20"
                    aria-label={`Remove ${fullName(member)}`}
                  >
                    <Trash2 size={17} />
                  </button>
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950/45 text-slate-500">
                    {memberIsAdmin ? <ShieldCheck size={17} /> : <UserRound size={17} />}
                  </span>
                )}
              </div>
            );
          })}

          {filteredMembers.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-8 text-center">
              <UsersRound className="mx-auto mb-3 text-slate-500" size={34} />
              <p className="text-sm font-semibold text-slate-200">No members found</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Try a different name, username, or email.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GroupMembers;
