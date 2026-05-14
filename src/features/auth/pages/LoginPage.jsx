import React, { useState } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { setToast } from "@/components/toast/toastUtils";
import { useLogin } from "@/api/authMutation.js";
import AuthBackground from "@/components/layout/AuthBackground.jsx";
import AuthShowcase from "@/components/layout/AuthShowcase.jsx";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const inputBase = "w-full rounded-2xl border bg-slate-950/55 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2";

const Login = () => {
  const navigate = useNavigate();
  const { mutateAsync: loginUser, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { userName: "", password: "" } });

  const onSubmit = async (data) => {
    try {
      const { data: response } = await loginUser(data);
      if (response.status) {
        setToast("success", "Logged in successfully");
        localStorage.setItem("chatToken", response.token);
        navigate("/");
      } else {
        setToast("error", response.message);
      }
    } catch (error) {
      setToast("error", error.message || "Login failed");
    }
  };

  return (
    <AuthBackground>
      <main className="grid h-screen overflow-y-auto lg:grid-cols-[45%_55%]">
        <AuthShowcase />

        <section className="flex min-h-full items-center justify-center px-4 py-8 md:px-8">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/72 p-6 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur-xl md:p-8">
            <div className="mb-8">
              <p className="mb-3 inline-flex rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                Welcome back
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Sign in to Discuss</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">Continue your private chats, groups, media, and reactions.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Username</span>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="text"
                    className={`${inputBase} ${errors.userName ? "border-rose-400/60 focus:ring-rose-400/25" : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"}`}
                    placeholder="stevo2202"
                    {...register("userName", { required: "Username is required", minLength: { value: 3, message: "At least 3 characters" } })}
                  />
                </div>
                {errors.userName && <p className="mt-1 text-xs text-rose-300">{errors.userName.message}</p>}
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Password</span>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`${inputBase} pr-12 ${errors.password ? "border-rose-400/60 focus:ring-rose-400/25" : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"}`}
                    placeholder="Enter your password"
                    {...register("password", { required: "Password is required", minLength: { value: 5, message: "At least 5 characters" } })}
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100" onClick={() => setShowPassword((value) => !value)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-rose-300">{errors.password.message}</p>}
              </label>

              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-sm font-semibold text-cyan-300 transition hover:text-cyan-200">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? <ButtonSpinner /> : <LogIn size={18} />}
                {isPending ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              New here?{" "}
              <Link to="/register" className="font-semibold text-cyan-300 hover:text-cyan-200">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </main>
    </AuthBackground>
  );
};

export default Login;
