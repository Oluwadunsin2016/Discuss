import { Camera, Check, RotateCcw, ShieldCheck, X } from "lucide-react";
import { LoadingSpinner } from "@/components/feedback/AppLoader";
import React, { useCallback, useRef, useState } from "react";
import Webcam from "react-webcam";

const CameraCapture = ({ setFile, setTakePicture }) => {
  const [capturedImage, setCapturedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cameraError, setCameraError] = useState("");
  const cameraRef = useRef(null);
  
  const videoConstraints = {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: "user",
  };

  const capture = useCallback(() => {
    const image = cameraRef.current?.getScreenshot();
    if (image) setCapturedImage(image);
  }, [cameraRef]);

  const upload = () => {
    setFile(capturedImage);
    setTakePicture(false);
  };

  const close = () => {
    setTakePicture(false);
  };

  const retake = () => {
    setCapturedImage(null);
  };

  return (
    <div className="fixed inset-0 z-[2300] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md">
      <section className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10">
        <header className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3 md:px-5">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">Camera</h2>
            <p className="text-xs text-slate-400">
              {capturedImage ? "Review your photo before saving." : "Frame the subject, then capture a clear profile photo."}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close camera"
          >
            <X size={18} />
          </button>
        </header>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black">
          <div className="relative aspect-[4/3] w-full max-h-[68vh] overflow-hidden bg-slate-900 md:aspect-video">
            <div className="pointer-events-none absolute inset-0 z-10 border-[10px] border-slate-950/20" />
            <div className="pointer-events-none absolute inset-5 z-10 rounded-[2rem] border border-white/15" />
            <div className="pointer-events-none absolute left-1/2 top-5 z-10 h-8 w-px -translate-x-1/2 bg-white/10" />
            <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 h-8 w-px -translate-x-1/2 bg-white/10" />
            <div className="pointer-events-none absolute left-5 top-1/2 z-10 h-px w-8 -translate-y-1/2 bg-white/10" />
            <div className="pointer-events-none absolute right-5 top-1/2 z-10 h-px w-8 -translate-y-1/2 bg-white/10" />

          {!capturedImage ? (
            <>
              {isLoading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-slate-950/70">
                  <LoadingSpinner size="lg" />
                  <p className="text-sm text-slate-300">Starting camera...</p>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15 text-red-300">
                    <Camera size={26} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">Camera unavailable</h3>
                    <p className="mt-1 text-sm text-slate-400">{cameraError}</p>
                  </div>
                </div>
              )}
              
              <Webcam
                ref={cameraRef}
                className={`h-full w-full object-cover ${isLoading || cameraError ? "invisible" : "visible"}`}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                onUserMedia={() => setIsLoading(false)}
                onUserMediaError={() => {
                  setIsLoading(false);
                  setCameraError("Allow camera access in your browser, then try again.");
                }}
              />
            </>
          ) : (
            <img
              src={capturedImage}
              alt="Captured"
              className="h-full w-full object-cover"
            />
          )}
          </div>
        </div>

        <footer className="border-t border-slate-800 bg-slate-900/70 px-4 py-4">
          {!capturedImage ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={capture}
                disabled={isLoading || !!cameraError}
                className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-slate-700 bg-slate-950 shadow-xl transition hover:border-cyan-300/70 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 active:scale-95"
                aria-label="Capture photo"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                  <Camera size={23} />
                </span>
              </button>
              <p className="text-center text-xs text-slate-400">Keep the face centered and use even lighting.</p>
            </div>
          ) : (
            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={retake}
                className="flex items-center justify-center gap-2 rounded-full border border-white/10 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                <RotateCcw size={16} />
                <span>Retake</span>
              </button>
              <button
                type="button"
                onClick={upload}
                className="flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-300"
              >
                <Check size={20} />
                <span>Use Photo</span>
              </button>
            </div>
          )}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={14} />
            Photo is only saved when you choose “Use Photo”.
          </div>
        </footer>
      </section>
    </div>
  );
};

export default CameraCapture;
