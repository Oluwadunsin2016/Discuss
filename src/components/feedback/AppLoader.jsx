import React from "react";
import { Check, MessageCircle } from "lucide-react";

const sizeClasses = {
  sm: {
    shell: "h-5 w-5",
    dot: "h-1.5 w-1.5",
    icon: 11,
  },
  md: {
    shell: "h-8 w-8",
    dot: "h-2 w-2",
    icon: 15,
  },
  lg: {
    shell: "h-14 w-14",
    dot: "h-3 w-3",
    icon: 22,
  },
};

export const LoadingSpinner = ({ size = "md", className = "" }) => {
  const config = sizeClasses[size] || sizeClasses.md;

  return (
    <span className={`relative inline-flex ${config.shell} items-center justify-center ${className}`} aria-hidden="true">
      <span className="absolute inset-0 rounded-full border border-cyan-300/15 bg-slate-950/40 shadow-lg shadow-cyan-950/20" />
      <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-300 border-r-cyan-200/70 animate-spin" />
      <span className="absolute inset-[22%] rounded-full bg-cyan-300/15" />
      <span className={`${config.dot} rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(103,232,249,0.8)]`} />
    </span>
  );
};

export const ButtonSpinner = ({ className = "" }) => (
  <LoadingSpinner size="sm" className={className} />
);

export const LoadingState = ({
  title = "Loading",
  description = "Preparing everything for you.",
  minHeight = "min-h-52",
  compact = false,
}) => (
  <div className={`flex ${minHeight} items-center justify-center px-6 text-center`}>
    <div className="flex flex-col items-center">
      <div className="relative">
        <span className="absolute inset-0 rounded-full bg-cyan-300/10 blur-xl" />
        <LoadingSpinner size={compact ? "md" : "lg"} />
      </div>
      <p className={`mt-4 font-semibold text-slate-100 ${compact ? "text-sm" : "text-base"}`}>{title}</p>
      {description && <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">{description}</p>}
    </div>
  </div>
);

export const FullScreenLoaderShell = ({ title = "Loading your messages", description = "Syncing your conversations and presence." }) => (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-6 text-center text-slate-100">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_34%),linear-gradient(135deg,_rgba(15,23,42,0.95),_rgba(8,47,73,0.78),_rgba(15,23,42,0.98))]" />
    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,_rgba(8,47,73,0.32),_transparent)]" />
    <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-[2rem] border border-white/10 bg-slate-950/55 p-8 shadow-2xl shadow-slate-950/30 ring-1 ring-cyan-300/10 backdrop-blur-xl">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-cyan-400 text-slate-950 shadow-xl shadow-cyan-950/30">
        <MessageCircle size={28} />
      </div>
      <LoadingSpinner size="lg" />
      <h1 className="mt-6 text-xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
      <div className="mt-7 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-cyan-300 via-emerald-300 to-cyan-200 shadow-[0_0_24px_rgba(103,232,249,0.45)] animate-[loaderBar_1.65s_ease-in-out_infinite]" />
      </div>
    </div>
    <style>{`
      @keyframes loaderBar {
        0% { transform: translateX(-110%); }
        50% { transform: translateX(65%); }
        100% { transform: translateX(210%); }
      }
    `}</style>
  </div>
);

export const UploadProgress = ({ value = 0 }) => {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-cyan-300/15 bg-slate-950/70 shadow-2xl shadow-slate-950/40 backdrop-blur">
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
        <circle cx="56" cy="56" r="48" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="8" />
        <circle
          cx="56"
          cy="56"
          r="48"
          fill="none"
          stroke="url(#uploadProgressGradient)"
          strokeLinecap="round"
          strokeWidth="8"
          strokeDasharray={`${2 * Math.PI * 48}`}
          strokeDashoffset={`${2 * Math.PI * 48 * (1 - safeValue / 100)}`}
          className="transition-all duration-300 ease-out"
        />
        <defs>
          <linearGradient id="uploadProgressGradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-center">
        <p className="text-xl font-bold text-slate-50">{safeValue}%</p>
        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Uploading</p>
      </div>
    </div>
  );
};

export const SuccessPulse = () => (
  <div className="absolute inset-0 z-50 flex items-center justify-center">
    <span className="absolute h-32 w-32 rounded-full bg-emerald-300/15 animate-ping" />
    <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-950/30">
      <Check size={46} strokeWidth={2.8} />
    </div>
  </div>
);
