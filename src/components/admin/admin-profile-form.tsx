"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Camera,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminProfile,
  updateAdminProfile,
  type AdminProfile,
} from "@/services/admin-profile.service";

const initialForm = {
  name: "",
  phone: "",
  address: "",
};

export default function AdminProfileForm() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [form, setForm] = useState(initialForm);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const data = await getAdminProfile();

        if (!active) return;

        setProfile(data);
        setForm({
          name: data.name,
          phone: data.phone,
          address: data.address,
        });
        setPreview(data.profileImage || "");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load admin profile",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!profileImageFile) return;

    const objectUrl = URL.createObjectURL(profileImageFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [profileImageFile]);

  function handleImageChange(file?: File) {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPEG, PNG, WebP or AVIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size cannot exceed 5 MB.");
      return;
    }

    setProfileImageFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    if (form.name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);

      const updated = await updateAdminProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        profileImageFile,
      });

      setProfile(updated);
      setForm({
        name: updated.name,
        phone: updated.phone,
        address: updated.address,
      });

      setProfileImageFile(null);
      setPreview(updated.profileImage || "");

      toast.success("Admin profile updated successfully.");

      // Reload Better Auth session so the new profile image
      // appears in the navbar immediately.
      window.location.reload();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update admin profile",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="animate-spin text-[#172B3A]" size={30} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Unable to load your profile. Please refresh and try again.
      </div>
    );
  }

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "A";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-[#E5E2D9] bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="font-heading text-lg font-bold text-[#172B3A]">
            Profile Photo
          </h2>
          <p className="mt-1 text-sm text-[#77828A]">
            Update the image displayed on your account and navbar.
          </p>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#F6F4EE] bg-[#D7F36B] text-2xl font-bold text-[#172B3A]">
            {preview ? (
              <img
                src={preview}
                alt="Admin profile"
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div>
            <label
              htmlFor="admin-profile-image"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#172B3A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#294456]"
            >
              <Camera size={17} />
              Choose Profile Image
            </label>

            <input
              id="admin-profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => handleImageChange(event.target.files?.[0])}
            />

            <p className="mt-2 text-xs text-[#899198]">
              JPEG, PNG, WebP or AVIF. Maximum 5 MB.
            </p>

            {profileImageFile && (
              <p className="mt-1 text-xs font-medium text-[#E47B5D]">
                Selected: {profileImageFile.name}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5E2D9] bg-white p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <UserRound size={20} />
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Personal Information
            </h2>
            <p className="mt-1 text-xs text-[#899198]">
              Manage your administrator account details.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="admin-name"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#899198]"
              />
              <input
                id="admin-name"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#E5E2D9] bg-[#FAFAF7] pl-11 pr-4 text-sm text-[#172B3A] outline-none focus:border-[#172B3A]"
                placeholder="Enter your name"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#899198]"
              />
              <input
                id="admin-email"
                type="email"
                readOnly
                value={profile.email}
                className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E5E2D9] bg-[#F2F1EC] pl-11 pr-4 text-sm text-[#899198] outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-[#899198]">
              Your account email cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="admin-phone"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#899198]"
              />
              <input
                id="admin-phone"
                maxLength={20}
                value={form.phone}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#E5E2D9] bg-[#FAFAF7] pl-11 pr-4 text-sm text-[#172B3A] outline-none focus:border-[#172B3A]"
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-address"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Address
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-4 text-[#899198]"
              />
              <textarea
                id="admin-address"
                rows={3}
                maxLength={300}
                value={form.address}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    address: event.target.value,
                  }))
                }
                className="w-full resize-y rounded-xl border border-[#E5E2D9] bg-[#FAFAF7] py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none focus:border-[#172B3A]"
                placeholder="Enter your address"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#DCE8B7] bg-[#F3F8E8] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#60751D]" />
          <div>
            <p className="text-sm font-bold text-[#34451A]">
              Administrator Account
            </p>
            <p className="mt-1 text-xs leading-5 text-[#607044]">
              Your administrator role and account permissions cannot be changed
              from this page.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#294456] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </section>
    </form>
  );
}
