import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import AuthBackground from "@/components/layout/AuthBackground.jsx";
import AuthShowcase from "@/components/layout/AuthShowcase.jsx";
import { useForgotPassword } from "@/api/authMutation.js";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const inputBase = "w-full rounded-2xl border bg-slate-950/55 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2";

const ForgotPasswordPage = () => {
  const { mutateAsync: forgotPassword, isPending } = useForgotPassword();
  const [resetUrl, setResetUrl] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: "" } });

  const onSubmit = async (data) => {
    try {
      const { data: response } = await forgotPassword({ email: data.email });
      setSubmittedEmail(data.email);
      setResetUrl(response.resetUrl || "");
      setToast("success", response.message || "Password reset instructions prepared");
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to prepare reset instructions");
    }
  };

  return (
    <AuthBackground>
      <main className="grid h-screen overflow-y-auto lg:grid-cols-[45%_55%]">
        <AuthShowcase eyebrow="Account recovery" title="Return to your conversations safely." />

        <section className="flex min-h-full items-center justify-center px-4 py-8 md:px-8">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/72 p-6 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur-xl md:p-8">
            <Link to="/login" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-200">
              <ArrowLeft size={16} />
              Back to sign in
            </Link>

            <div className="mb-8">
              <p className="mb-3 inline-flex rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                Forgot password
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Reset your password</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Enter your account email and we will send a secure reset link if the account exists.
              </p>
            </div>

            {submittedEmail && (
              <div className="mb-5 rounded-3xl border border-emerald-300/15 bg-emerald-400/10 p-4">
                <div className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-200" size={19} />
                  <div>
                    <p className="text-sm font-semibold text-emerald-100">Request received</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      If {submittedEmail} belongs to an account, a reset link has been sent to that inbox.
                    </p>
                  </div>
                </div>
                {resetUrl && (
                  <Link
                    to={resetUrl.replace(window.location.origin, "")}
                    className="mt-4 block rounded-2xl border border-cyan-300/20 bg-slate-950/65 px-4 py-3 text-center text-sm font-semibold text-cyan-200 transition hover:bg-slate-900"
                  >
                    Open development reset link
                  </Link>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Email address</span>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="email"
                    className={`${inputBase} ${errors.email ? "border-rose-400/60 focus:ring-rose-400/25" : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"}`}
                    placeholder="you@example.com"
                    {...register("email", {
                      required: "Email is required",
                      pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" },
                    })}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-rose-300">{errors.email.message}</p>}
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? <ButtonSpinner /> : <Mail size={18} />}
                {isPending ? "Preparing link..." : "Send reset link"}
              </button>
            </form>
          </div>
        </section>
      </main>
    </AuthBackground>
  );
};

export default ForgotPasswordPage;
