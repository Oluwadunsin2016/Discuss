import React from "react";
import {
  LogOut,
  MessageCircleMore,
  MessagesSquare,
  UserRoundSearch,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const sections = [
  { name: "Chats", icon: MessagesSquare },
  { name: "Contacts", icon: UserRoundSearch },
  { name: "Groups", icon: UsersRound },
];

const DesktopTooltip = ({ label, tone = "default" }) => (
  <span
    className={`pointer-events-none absolute left-[calc(100%+0.8rem)] top-1/2 z-[9999] -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold opacity-0 shadow-2xl backdrop-blur transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
      tone === "danger"
        ? "border-red-400/20 bg-red-950/95 text-red-100"
        : "border-cyan-300/10 bg-slate-800/95 text-slate-100"
    }`}
  >
    {label}
  </span>
);

const DesktopNavButton = ({ name, icon, active, onSelect }) => {
  const Icon = icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(name)}
      className={`group relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl transition-all ${
        active
          ? "bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/25"
          : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
      }`}
      aria-label={name}
      aria-current={active ? "page" : undefined}
    >
      {active && <span className="absolute -left-2 h-7 w-1 rounded-full bg-cyan-300" />}
      <Icon size={21} strokeWidth={active ? 2.4 : 2} />
      <DesktopTooltip label={name} />
    </button>
  );
};

const MobileNavButton = ({ name, icon, active, onSelect }) => {
  const Icon = icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(name)}
      className={`flex min-w-16 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition-all ${
        active
          ? "bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/25"
          : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
      }`}
      aria-label={name}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={19} strokeWidth={active ? 2.4 : 2} />
      <span className={active ? "text-slate-950" : "text-slate-400"}>{name}</span>
    </button>
  );
};

const AppNavigation = ({ currentPosition, setCurrentPosition }) => {
  const { authUser: currentUser, logout } = useAuth();

  const changePosition = (name) => {
    setCurrentPosition(name);
  };

  if (!currentUser) return null;

  return (
    <nav className="relative z-[2000] overflow-visible">
      <div className="relative z-[2000] hidden h-screen w-[4.75rem] flex-col justify-between overflow-visible border-r border-white/10 bg-slate-950/80 px-3 py-4 shadow-2xl shadow-slate-950/40 backdrop-blur-xl md:flex">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => changePosition("Chats")}
            className="group relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-200 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-400/15"
            aria-label="Go to chats"
          >
            <MessageCircleMore size={23} />
            <DesktopTooltip label="Discuss" />
          </button>

          <div className="relative z-[2001] flex flex-col gap-3 overflow-visible">
            {sections.map((section) => (
              <DesktopNavButton
                key={section.name}
                {...section}
                active={currentPosition === section.name}
                onSelect={changePosition}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => changePosition("Profile")}
            className={`group relative h-12 w-12 overflow-visible rounded-2xl border transition ${
              currentPosition === "Profile"
                ? "border-cyan-300 shadow-lg shadow-cyan-950/25"
                : "border-white/10 hover:border-cyan-300/40"
            }`}
            aria-label="Profile"
            aria-current={currentPosition === "Profile" ? "page" : undefined}
          >
            <span className="block h-full w-full overflow-hidden rounded-2xl">
              {currentPosition === "Profile" && (
                <span className="absolute -left-2 top-1/2 z-10 h-7 w-1 -translate-y-1/2 rounded-full bg-cyan-300" />
              )}
              <img src={currentUser.profileImage} className="h-full w-full object-cover" alt="Profile" />
            </span>
            <DesktopTooltip label="Profile" />
          </button>

          <button
            type="button"
            className="group relative flex h-12 w-12 items-center justify-center rounded-2xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-200"
            onClick={logout}
            aria-label="Logout"
          >
            <LogOut size={21} />
            <DesktopTooltip label="Logout" tone="danger" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 bg-slate-950/90 px-3 py-2 shadow-2xl shadow-slate-950/50 backdrop-blur-xl md:hidden">
        <div className="flex flex-1 items-center gap-1">
          {sections.map((section) => (
            <MobileNavButton
              key={section.name}
              {...section}
              active={currentPosition === section.name}
              onSelect={changePosition}
            />
          ))}
          <button
            type="button"
            onClick={() => changePosition("Profile")}
            className={`flex min-w-16 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition-all ${
              currentPosition === "Profile"
                ? "bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/25"
                : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
            }`}
            aria-label="Profile"
            aria-current={currentPosition === "Profile" ? "page" : undefined}
          >
            <span className="relative h-5 w-5 overflow-hidden rounded-full">
              <img src={currentUser.profileImage} className="h-full w-full object-cover" alt="" />
            </span>
            <span>Profile</span>
          </button>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-200"
          onClick={logout}
          aria-label="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </nav>
  );
};

export default AppNavigation;
