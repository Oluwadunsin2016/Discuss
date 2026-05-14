import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCcw, Router, WifiOff } from "lucide-react";
import AuthBackground from "@/components/layout/AuthBackground";
import AuthShowcase from "@/components/layout/AuthShowcase";
import { LoadingSpinner } from "@/components/feedback/AppLoader";

const OfflinePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    let countdownInterval;

    const startRedirect = () => {
      if (!navigator.onLine) return undefined;

      setIsRedirecting(true);
      setCountdown(5);

      clearInterval(countdownInterval);
      countdownInterval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            navigate(location.state?.from || "/", { replace: true });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    startRedirect();
    window.addEventListener("online", startRedirect);

    return () => {
      clearInterval(countdownInterval);
      window.removeEventListener("online", startRedirect);
    };
  }, [navigate, location.state]);

  const handleRetry = () => {
    if (navigator.onLine) {
      navigate(location.state?.from || "/");
      return;
    }
    setCountdown(5);
  };

  return (
    <AuthBackground>
      <main className="grid h-screen overflow-y-auto p-4 md:p-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <AuthShowcase
          eyebrow="Connection status"
          title="Your conversations are waiting."
          description="We paused the app because the network dropped. Once your connection returns, we will take you back to where you were."
        />

        <section className="flex min-h-full items-center justify-center">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/72 p-6 text-center shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur-xl md:p-8">
            <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl ${isRedirecting ? "bg-emerald-400/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
              {isRedirecting ? <Router size={38} /> : <WifiOff size={38} />}
            </div>

            {isRedirecting ? (
              <>
                <p className="mb-3 inline-flex rounded-full border border-emerald-300/15 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Connection restored
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Back online</h1>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Redirecting you back to the app in {countdown} seconds.
                </p>
                <div className="mt-7 flex justify-center">
                  <LoadingSpinner size="lg" />
                </div>
              </>
            ) : (
              <>
                <p className="mb-3 inline-flex rounded-full border border-red-300/15 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-200">
                  Network unavailable
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-50">You are offline</h1>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Check your Wi-Fi or mobile data. We will automatically reconnect when the network is back.
                </p>

                <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/60 p-4 text-left">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                      <LoadingSpinner size="sm" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">Still checking</p>
                      <p className="text-xs leading-5 text-slate-500">Your session stays protected while we wait for a stable connection.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <button
                    onClick={handleRetry}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300"
                  >
                    <RefreshCcw size={18} />
                    Retry
                  </button>

                  <button
                    onClick={() => navigate("/")}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                  >
                    <ArrowLeft size={18} />
                    Go home
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </AuthBackground>
  );
};

export default OfflinePage;
