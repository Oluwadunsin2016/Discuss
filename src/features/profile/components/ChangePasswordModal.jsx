import React, { useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { useChangePassword } from "@/api/authMutation";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const inputBase =
  "w-full rounded-2xl border bg-slate-950/55 py-3 pl-11 pr-12 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2";

const fieldClass = (error) =>
  `${inputBase} ${
    error
      ? "border-rose-400/60 focus:ring-rose-400/25"
      : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"
  }`;

const PasswordField = ({ name, label, placeholder, rules, error, isVisible, onToggleVisibility, register }) => (
  <label className="block">
    <span className="mb-2 block text-sm font-medium text-slate-300">{label}</span>
    <div className="relative">
      <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
      <input
        type={isVisible ? "text" : "password"}
        className={fieldClass(error)}
        placeholder={placeholder}
        {...register(name, rules)}
      />
      <button
        type="button"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-100"
        onClick={() => onToggleVisibility(name)}
        aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
    {error && <p className="mt-1 text-xs text-rose-300">{error.message}</p>}
  </label>
);

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const { mutateAsync: changePassword, isPending } = useChangePassword();
  const [visibleFields, setVisibleFields] = useState({});

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (!isOpen) return null;

  const toggleVisibility = (field) => {
    setVisibleFields((current) => ({ ...current, [field]: !current[field] }));
  };

  const closeModal = () => {
    if (isPending) return;
    reset();
    onClose();
  };

  const onSubmit = async (data) => {
    try {
      const { data: response } = await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      setToast("success", response?.message || "Password changed successfully");
      closeModal();
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to change password");
    }
  };

  return (
    <div className="fixed inset-0 z-[3200] flex items-center justify-center bg-slate-950/75 px-4 py-6 backdrop-blur-md">
      <button className="absolute inset-0 cursor-default" type="button" onClick={closeModal} aria-label="Close modal" />

      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan-400/10 to-transparent" />
        <div className="relative">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/25">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Security</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-50">Change password</h2>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Confirm your current password before choosing a new one.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeModal}
              disabled={isPending}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-60"
              aria-label="Close change password"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <PasswordField
              name="currentPassword"
              label="Current password"
              placeholder="Enter current password"
              rules={{ required: "Current password is required" }}
              error={errors.currentPassword}
              isVisible={visibleFields.currentPassword}
              onToggleVisibility={toggleVisibility}
              register={register}
            />
            <PasswordField
              name="newPassword"
              label="New password"
              placeholder="Enter new password"
              rules={{
                required: "New password is required",
                minLength: { value: 5, message: "At least 5 characters" },
                validate: (value) => value !== watch("currentPassword") || "Use a password different from the current one",
              }}
              error={errors.newPassword}
              isVisible={visibleFields.newPassword}
              onToggleVisibility={toggleVisibility}
              register={register}
            />
            <PasswordField
              name="confirmPassword"
              label="Confirm new password"
              placeholder="Repeat new password"
              rules={{
                required: "Please confirm your new password",
                validate: (value) => value === watch("newPassword") || "Passwords do not match",
              }}
              error={errors.confirmPassword}
              isVisible={visibleFields.confirmPassword}
              onToggleVisibility={toggleVisibility}
              register={register}
            />

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? <ButtonSpinner /> : <ShieldCheck size={18} />}
                {isPending ? "Saving..." : "Update"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
