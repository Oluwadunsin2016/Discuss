import React from "react";
import { MessageCircleMore, ShieldCheck, Sparkles, Zap } from "lucide-react";
import authChatBackgroundImage from "@/assets/auth-chat-background.jpeg";

const AuthShowcase = ({ eyebrow = "Private conversations", title = "Let every conversation feel present.", description }) => {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden border-r border-white/10 bg-slate-950 lg:block">
      <img
        src={authChatBackgroundImage}
        alt="Chat interface preview"
        className="absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(2,6,23,0.72)_0%,rgba(15,23,42,0.55)_46%,rgba(8,47,73,0.38)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.18),transparent_18rem),radial-gradient(circle_at_85%_80%,rgba(16,185,129,0.12),transparent_18rem)]" />

      <div className="relative z-10 flex min-h-screen flex-col justify-between p-8 xl:p-12">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/15 text-cyan-100 shadow-lg shadow-cyan-950/20">
              <MessageCircleMore size={24} />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-100">Discuss</p>
              <p className="text-xs text-slate-400">Secure chat workspace</p>
            </div>
          </div>
        </div>

        <div className="max-w-xl pb-8">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-100 backdrop-blur">
            <Sparkles size={14} />
            {eyebrow}
          </p>
          <h2 className="text-5xl font-semibold leading-tight tracking-tight text-slate-50 xl:text-6xl">{title}</h2>
          <p className="mt-5 max-w-lg text-base leading-8 text-slate-300">
            {description || "A focused messaging experience for direct chats, groups, shared media, replies, reactions, and the everyday work of staying close to people."}
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 shadow-xl backdrop-blur">
              <ShieldCheck className="mb-3 text-cyan-200" size={20} />
              <p className="text-sm font-semibold text-slate-100">Protected sessions</p>
              <p className="mt-1 text-xs text-slate-400">Token based access</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 shadow-xl backdrop-blur">
              <Zap className="mb-3 text-amber-200" size={20} />
              <p className="text-sm font-semibold text-slate-100">Fast messaging</p>
              <p className="mt-1 text-xs text-slate-400">Live chat updates</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AuthShowcase;
