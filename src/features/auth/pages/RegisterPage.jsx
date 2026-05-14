import React, { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound, UserRoundPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { setToast } from "@/components/toast/toastUtils";
import { useRegister } from "@/api/authMutation.js";
import AuthBackground from "@/components/layout/AuthBackground.jsx";
import AuthShowcase from "@/components/layout/AuthShowcase.jsx";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const inputBase = "w-full rounded-2xl border bg-slate-950/55 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2";

const Register = () => {
  const navigate = useNavigate();
  const { mutateAsync: registerUser, isPending } = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      userName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      const { data: response } = await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        userName: data.userName,
        email: data.email,
        password: data.password,
      });

      if (response.status) {
        setToast("success", "Registration successful");
        localStorage.setItem("chatToken", response.token);
        navigate("/");
      } else {
        setToast("error", response.message);
      }
    } catch (error) {
      setToast("error", error.message || "Registration failed");
    }
  };

  const fieldClass = (error) => `${inputBase} ${error ? "border-rose-400/60 focus:ring-rose-400/25" : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"}`;

  return (
    <AuthBackground>
      <main className="grid h-screen overflow-y-auto lg:grid-cols-[45%_55%]">
        <AuthShowcase eyebrow="Create your space" title="Start conversations that feel effortless." />

        <section className="flex min-h-full items-center justify-center px-4 py-8 md:px-8">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/72 p-6 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur-xl md:p-8">
            <div className="mb-7">
              <p className="mb-3 inline-flex rounded-full border border-cyan-300/15 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                Join Discuss
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Create your account</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">Set up your identity and start messaging with contacts and groups.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">First name</span>
                  <div className="relative">
                    <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input className={fieldClass(errors.firstName)} placeholder="John" {...register("firstName", { required: "First name is required", minLength: { value: 3, message: "At least 3 characters" }, maxLength: { value: 20, message: "Maximum 20 characters" } })} />
                  </div>
                  {errors.firstName && <p className="mt-1 text-xs text-rose-300">{errors.firstName.message}</p>}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">Last name</span>
                  <div className="relative">
                    <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input className={fieldClass(errors.lastName)} placeholder="Doe" {...register("lastName", { required: "Last name is required", minLength: { value: 3, message: "At least 3 characters" }, maxLength: { value: 20, message: "Maximum 20 characters" } })} />
                  </div>
                  {errors.lastName && <p className="mt-1 text-xs text-rose-300">{errors.lastName.message}</p>}
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Username</span>
                <div className="relative">
                  <UserRoundPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input className={fieldClass(errors.userName)} placeholder="johndoe123" {...register("userName", { required: "Username is required", minLength: { value: 3, message: "At least 3 characters" }, maxLength: { value: 15, message: "Maximum 15 characters" } })} />
                </div>
                {errors.userName && <p className="mt-1 text-xs text-rose-300">{errors.userName.message}</p>}
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Email</span>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input type="email" className={fieldClass(errors.email)} placeholder="john@example.com" {...register("email", { required: "Email is required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" } })} />
                </div>
                {errors.email && <p className="mt-1 text-xs text-rose-300">{errors.email.message}</p>}
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">Password</span>
                  <div className="relative">
                    <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input type={showPassword ? "text" : "password"} className={`${fieldClass(errors.password)} pr-12`} placeholder="Create password" {...register("password", { required: "Password is required", minLength: { value: 5, message: "At least 5 characters" } })} />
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
                    <input type={showConfirmPassword ? "text" : "password"} className={`${fieldClass(errors.confirmPassword)} pr-12`} placeholder="Repeat password" {...register("confirmPassword", { required: "Please confirm your password", validate: (value) => value === watch("password") || "Passwords do not match" })} />
                    <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100" onClick={() => setShowConfirmPassword((value) => !value)}>
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-xs text-rose-300">{errors.confirmPassword.message}</p>}
                </label>
              </div>

              <button type="submit" disabled={isPending} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70">
                {isPending ? <ButtonSpinner /> : <UserRoundPlus size={18} />}
                {isPending ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-cyan-300 hover:text-cyan-200">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </main>
    </AuthBackground>
  );
};

export default Register;
