import React from "react";
import {
  CalendarDays,
  FileText,
  Globe,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import MediaGalleryPanel from "@/components/common/MediaGalleryPanel";

export const formatJoinedDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export const InfoRow = ({ icon, label, value, href, multiline = false }) => {
  if (!value) return null;
  const IconComponent = icon;

  const content = (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`text-sm font-medium text-slate-100 ${multiline ? "whitespace-pre-wrap break-words leading-6" : "truncate"}`}>
        {value}
      </p>
    </div>
  );

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/55 p-3 shadow-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-200">
        <IconComponent size={17} />
      </span>
      {href ? (
        <a className="min-w-0 hover:text-cyan-200" href={href} target="_blank" rel="noreferrer">
          {content}
        </a>
      ) : content}
    </div>
  );
};

export const ProfileHero = ({
  image,
  title,
  subtitle,
  meta,
  status,
  action,
  onImageClick,
  imageControl,
}) => (
  <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 text-slate-100 shadow-xl ring-1 ring-cyan-300/10 backdrop-blur">
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        <button
          type="button"
          onClick={onImageClick}
          className="h-32 w-32 overflow-hidden rounded-full border-4 border-white/80 bg-slate-900 shadow-lg"
          aria-label={`Preview ${title} image`}
        >
          <img src={image} alt={title} className="h-full w-full object-cover object-top" />
        </button>
        {imageControl}
      </div>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      {status && <p className="mt-2 max-w-xs text-sm text-slate-300">{status}</p>}
      {meta && <p className="mt-2 text-xs font-medium text-slate-500">{meta}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  </section>
);

export const ProfileDetails = ({ user }) => (
  <section className="space-y-3">
    <InfoRow icon={MessageSquare} label="About" value={user?.bio || user?.statusMessage} multiline />
    <InfoRow icon={Mail} label="Email" value={user?.email} />
    <InfoRow icon={Phone} label="Phone" value={user?.phone} />
    <InfoRow icon={MapPin} label="Location" value={user?.location} />
    <InfoRow icon={Globe} label="Website" value={user?.website} href={user?.website?.startsWith("http") ? user.website : user?.website ? `https://${user.website}` : ""} />
    <InfoRow icon={CalendarDays} label="Joined" value={formatJoinedDate(user?.createdAt)} />
  </section>
);

export const GroupDetails = ({ group, createdPeriod, memberCount }) => (
  <section className="space-y-3">
    <InfoRow icon={MessageSquare} label="Description" value={group?.description || "No description yet"} />
    <InfoRow icon={ShieldCheck} label="Admin" value={group?.admin?.userName || "Group admin"} />
    <InfoRow icon={Users} label="Members" value={memberCount ? `${memberCount} members` : "No members loaded"} />
    <InfoRow icon={CalendarDays} label="Created" value={createdPeriod?.date} />
  </section>
);

export const ProfileMediaSection = ({ messages = [], title = "Media, docs and links" }) => (
  <section className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
    <div className="mb-4 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
        <p className="text-xs text-slate-400">Photos, videos, documents and shared files</p>
      </div>
      <div className="flex -space-x-2 text-cyan-200">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-900">
          <ImageIcon size={15} />
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-900">
          <FileText size={15} />
        </span>
      </div>
    </div>
    <MediaGalleryPanel messages={messages} />
  </section>
);
