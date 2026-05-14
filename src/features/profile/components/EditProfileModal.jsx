import React from "react";
import { useForm } from "react-hook-form";
import { Save, X } from "lucide-react";
import { useUpdateUser } from "@/api/authMutation";
import { setToast } from "@/components/toast/toastUtils";
import { ButtonSpinner } from "@/components/feedback/AppLoader";

const Field = ({ label, error, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
    {children}
    {error && <span className="mt-1 block text-xs text-red-300">{error.message}</span>}
  </label>
);

const inputClass = "w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20";

const EditProfileModal = ({ currentUser, setEditMode }) => {
  const { mutateAsync: updateUser, isPending } = useUpdateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: currentUser?.firstName || "",
      lastName: currentUser?.lastName || "",
      userName: currentUser?.userName || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "",
      location: currentUser?.location || "",
      website: currentUser?.website || "",
      statusMessage: currentUser?.statusMessage || "Available",
      bio: currentUser?.bio || "",
    },
  });

  const closeIt = () => setEditMode(false);

  const handleSubmitForm = async (payload) => {
    try {
      const { data: response } = await updateUser(payload);
      if (response.status) {
        setToast("success", "Profile updated successfully");
        closeIt();
      }
    } catch (error) {
      setToast("error", error?.response?.data?.message || "Unable to update profile");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={closeIt}
    >
      <form
        onSubmit={handleSubmit(handleSubmitForm)}
        className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl ring-1 ring-cyan-300/10"
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-900/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">Edit profile</h2>
            <p className="text-xs text-slate-400">Update how people see and contact you.</p>
          </div>
          <button type="button" onClick={closeIt} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="grid max-h-[calc(92vh-9rem)] gap-4 overflow-y-auto px-5 py-5 md:grid-cols-2">
          <Field label="First name" error={errors.firstName}>
            <input {...register("firstName", { required: "First name is required", minLength: { value: 2, message: "Too short" } })} className={inputClass} />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <input {...register("lastName", { required: "Last name is required", minLength: { value: 2, message: "Too short" } })} className={inputClass} />
          </Field>
          <Field label="Username" error={errors.userName}>
            <input {...register("userName", { required: "Username is required", minLength: { value: 3, message: "At least 3 characters" } })} className={inputClass} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" },
              })}
              className={inputClass}
            />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input {...register("phone", { maxLength: { value: 30, message: "Keep phone under 30 characters" } })} className={inputClass} placeholder="+234..." />
          </Field>
          <Field label="Location" error={errors.location}>
            <input {...register("location", { maxLength: { value: 80, message: "Keep location under 80 characters" } })} className={inputClass} placeholder="City, country" />
          </Field>
          <Field label="Website" error={errors.website}>
            <input {...register("website", { maxLength: { value: 120, message: "Keep website under 120 characters" } })} className={inputClass} placeholder="example.com" />
          </Field>
          <Field label="Status" error={errors.statusMessage}>
            <input {...register("statusMessage", { maxLength: { value: 80, message: "Keep status under 80 characters" } })} className={inputClass} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Bio" error={errors.bio}>
              <textarea
                {...register("bio", { maxLength: { value: 160, message: "Keep bio under 160 characters" } })}
                className={`${inputClass} min-h-24 resize-none`}
                placeholder="A short note about you"
              />
            </Field>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 bg-slate-900/50 px-5 py-4">
          <button type="button" onClick={closeIt} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-900/10 hover:bg-cyan-300 disabled:opacity-70"
          >
            {isPending ? <ButtonSpinner /> : <Save size={16} />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfileModal;
