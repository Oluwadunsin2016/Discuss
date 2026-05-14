import React, { useState } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import AuthBackground from "@/components/layout/AuthBackground.jsx";
import AuthShowcase from "@/components/layout/AuthShowcase.jsx";
import { useResetPassword } from "@/api/authMutation.js";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const inputBase = "w-full rounded-2xl border bg-slate-950/55 py-3 pl-11 pr-12 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2";

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { mutateAsync: resetPassword, isPending } = useResetPassword();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { password: "", confirmPassword: "" } });

  const onSubmit = async (data) => {
    try {
      const { data: response } = await resetPassword({ token, password: data.password });
      setToast("success", response.message || "Password reset successfully");
      navigate("/login");
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to reset password");
    }
  };

  const fieldClass = (error) => `${inputBase} ${error ? "border-rose-400/60 focus:ring-rose-400/25" : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"}`;

  return (
    <AuthBackground>
      <main className="grid h-screen overflow-y-auto lg:grid-cols-[45%_55%]">
        <AuthShowcase eyebrow="Secure reset" title="Choose a new key for your account." />

        <section className="flex min-h-full items-center justify-center px-4 py-8 md:px-8">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/72 p-6 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur-xl md:p-8">
            <Link to="/login" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-200">
              <ArrowLeft size={16} />
              Back to sign in
            </Link>

            <div className="mb-8">
              <p className="mb-3 inline-flex rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                Reset password
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Create a new password</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Use a password that is private, memorable, and at least 5 characters long.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">New password</span>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    className={fieldClass(errors.password)}
                    placeholder="Enter new password"
                    {...register("password", { required: "Password is required", minLength: { value: 5, message: "At least 5 characters" } })}
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100" onClick={() => setShowPassword((value) => !value)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-rose-300">{errors.password.message}</p>}
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Confirm password</span>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className={fieldClass(errors.confirmPassword)}
                    placeholder="Repeat new password"
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (value) => value === watch("password") || "Passwords do not match",
                    })}
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100" onClick={() => setShowConfirmPassword((value) => !value)}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-xs text-rose-300">{errors.confirmPassword.message}</p>}
              </label>

              <button
                type="submit"
                disabled={isPending || !token}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? <ButtonSpinner /> : <ShieldCheck size={18} />}
                {isPending ? "Resetting..." : "Reset password"}
              </button>
            </form>
          </div>
        </section>
      </main>
    </AuthBackground>
  );
};

export default ResetPasswordPage;
