"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";

import { toast } from "sonner";

import {
  getBuyerProfile,
  updateBuyerProfile,
  type BuyerProfile,
} from "@/services/buyer-profile.service";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const initialForm = {
  name: "",
  phone: "",
  address: "",
};

type BuyerProfileFormValues = typeof initialForm;

/* -------------------------------------------------------
   DATE FORMAT
------------------------------------------------------- */

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/* -------------------------------------------------------
   GET INITIALS
------------------------------------------------------- */

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

/* -------------------------------------------------------
   BUYER PROFILE FORM
------------------------------------------------------- */

export default function BuyerProfileForm() {
  const [profile, setProfile] = useState<BuyerProfile | null>(null);

  const [form, setForm] = useState<BuyerProfileFormValues>(initialForm);

  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);

  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* -----------------------------------------------------
     LOAD BUYER PROFILE
  ----------------------------------------------------- */

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getBuyerProfile();

      setProfile(result);

      setForm({
        name: result.name || "",
        phone: result.phone || "",
        address: result.address || "",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load your profile.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  /* -----------------------------------------------------
     CLEANUP IMAGE PREVIEW
  ----------------------------------------------------- */

  useEffect(() => {
    return () => {
      if (profileImagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);

  /* -----------------------------------------------------
     TEXT INPUT HANDLING
  ----------------------------------------------------- */

  function handleTextChange(
    field: keyof BuyerProfileFormValues,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  /* -----------------------------------------------------
     PROFILE IMAGE HANDLING
  ----------------------------------------------------- */

  function handleProfileImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!PROFILE_IMAGE_TYPES.includes(file.type)) {
      toast.error("Choose a JPEG, PNG, WebP or AVIF profile image.");

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Profile image must be smaller than 5 MB.");

      event.target.value = "";
      return;
    }

    setProfileImageFile(file);
    setProfileImagePreview(URL.createObjectURL(file));
  }

  /* -----------------------------------------------------
     SAVE PROFILE
  ----------------------------------------------------- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || saving) return;

    const name = form.name.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();

    if (name.length < 2 || name.length > 80) {
      toast.error("Full name must be between 2 and 80 characters.");
      return;
    }

    if (phone.length > 20) {
      toast.error("Phone number cannot exceed 20 characters.");
      return;
    }

    if (address.length > 300) {
      toast.error("Address cannot exceed 300 characters.");
      return;
    }

    try {
      setSaving(true);

      const updatedProfile = await updateBuyerProfile({
        name,
        phone,
        address,
        profileImageFile,
      });

      setProfile(updatedProfile);

      setForm({
        name: updatedProfile.name || "",
        phone: updatedProfile.phone || "",
        address: updatedProfile.address || "",
      });

      setProfileImageFile(null);
      setProfileImagePreview(null);

      toast.success("Your profile has been updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* -----------------------------------------------------
     LOADING STATE
  ----------------------------------------------------- */

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-[#E2E0D8]" />

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-6">
          <div className="flex items-center gap-5">
            <div className="h-24 w-24 animate-pulse rounded-full bg-[#E2E0D8]" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-40 animate-pulse rounded bg-[#E2E0D8]" />
              <div className="h-3 w-56 animate-pulse rounded bg-[#E2E0D8]" />
            </div>
          </div>

          <div className="mt-8 space-y-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-[#E2E0D8]" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-[#E2E0D8]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* -----------------------------------------------------
     ERROR STATE
  ----------------------------------------------------- */

  if (error && !profile) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-5 py-14 text-center">
        <AlertCircle size={40} className="text-red-500" />

        <h2 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Unable to Load Profile
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#65717A]">
          {error}
        </p>

        <button
          type="button"
          onClick={() => void fetchProfile()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29465B]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const imageSource = profileImagePreview || profile.profileImage || "";

  /* -----------------------------------------------------
     PROFILE FORM
  ----------------------------------------------------- */

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Page Heading */}
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
          Account Settings
        </p>

        <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
          Profile Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#65717A]">
          Manage your personal information and profile image. Keep your details
          up to date for a better shopping experience.
        </p>
      </section>

      {/* Account Summary */}
      <section className="overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white">
        <div className="h-24 bg-[#172B3A]" />

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#D7F36B] shadow-sm">
                {imageSource ? (
                  <Image
                    src={imageSource}
                    alt="Buyer profile image"
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-[#172B3A]">
                    {getInitials(profile.name)}
                  </span>
                )}
              </div>

              <div className="min-w-0 pb-1">
                <h2 className="truncate font-heading text-lg font-bold text-[#172B3A]">
                  {profile.name}
                </h2>

                <p className="mt-1 truncate text-xs text-[#899198]">
                  {profile.email}
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D7F36B]/40 px-3 py-1.5 text-xs font-bold text-[#172B3A]">
              <ShieldCheck size={14} />
              Buyer Account
            </span>
          </div>

          <div className="mt-6 grid gap-4 border-t border-[#E2E0D8] pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                <CalendarDays size={17} />
              </div>

              <div>
                <p className="text-[10px] text-[#899198]">Member Since</p>

                <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                <LockKeyhole size={17} />
              </div>

              <div>
                <p className="text-[10px] text-[#899198]">Account Email</p>

                <p className="mt-0.5 max-w-[230px] truncate text-sm font-semibold text-[#172B3A]">
                  {profile.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Image */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
              <ImagePlus size={20} />
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                Profile Image
              </h2>

              <p className="mt-1 text-xs text-[#899198]">
                Choose a clear image to personalize your account.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E0D8] bg-[#F6F4EE]">
              {imageSource ? (
                <Image
                  src={imageSource}
                  alt="Profile preview"
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <UserRound size={38} className="text-[#899198]" />
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="buyer-profile-image"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 py-3 text-sm font-semibold text-[#172B3A] transition hover:border-[#172B3A] hover:bg-[#F6F4EE]"
              >
                <Upload size={16} />
                Choose Profile Image
              </label>

              <input
                id="buyer-profile-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleProfileImageChange}
                className="sr-only"
              />

              <p className="mt-2 text-xs text-[#899198]">
                JPEG, PNG, WebP or AVIF. Maximum 5 MB.
              </p>

              {profileImageFile && (
                <p className="mt-2 break-all text-xs font-medium text-[#E47B5D]">
                  Selected: {profileImageFile.name}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
              <UserRound size={20} />
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                Personal Information
              </h2>

              <p className="mt-1 text-xs text-[#899198]">
                Update your account details.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Full Name */}
            <div>
              <label
                htmlFor="buyer-name"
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
                  id="buyer-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(event) =>
                    handleTextChange("name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] pl-11 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
                />
              </div>

              <p className="mt-1.5 text-[11px] text-[#899198]">
                2–80 characters.
              </p>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="buyer-email"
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
                  id="buyer-email"
                  type="email"
                  value={profile.email}
                  readOnly
                  className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E2E0D8] bg-[#F2F1EC] pl-11 pr-4 text-sm text-[#899198] outline-none"
                />

                <LockKeyhole
                  size={15}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#899198]"
                />
              </div>

              <p className="mt-1.5 text-[11px] text-[#899198]">
                Your account email cannot be changed here.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="buyer-phone"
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
                  id="buyer-phone"
                  type="tel"
                  maxLength={20}
                  value={form.phone}
                  onChange={(event) =>
                    handleTextChange("phone", event.target.value)
                  }
                  placeholder="Enter your phone number"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] pl-11 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="buyer-address"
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
                  id="buyer-address"
                  rows={4}
                  maxLength={300}
                  value={form.address}
                  onChange={(event) =>
                    handleTextChange("address", event.target.value)
                  }
                  placeholder="Enter your area, city and complete address"
                  className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
                />
              </div>

              <div className="mt-1.5 flex justify-between gap-3 text-[11px] text-[#899198]">
                <span>Maximum 300 characters.</span>
                <span>{form.address.length}/300</span>
              </div>
            </div>
          </div>
        </section>

        {/* Security Notice */}
        <section className="flex items-start gap-3 rounded-2xl border border-[#DCE6C6] bg-[#F7FAEF] p-5">
          <ShieldCheck size={21} className="mt-0.5 shrink-0 text-[#607B2F]" />

          <div>
            <h3 className="text-sm font-bold text-[#34451C]">
              Your Account Security
            </h3>

            <p className="mt-1 text-xs leading-5 text-[#63734C]">
              Your email address and account role are protected. Only your
              personal profile information can be updated here.
            </p>
          </div>
        </section>

        {/* Save */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setForm({
                name: profile.name || "",
                phone: profile.phone || "",
                address: profile.address || "",
              });

              setProfileImageFile(null);
              setProfileImagePreview(null);
            }}
            className="rounded-xl border border-[#E2E0D8] bg-white px-6 py-3 text-sm font-semibold text-[#64717A] transition hover:bg-[#F6F4EE] disabled:opacity-50"
          >
            Reset Changes
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#29465B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Saving Profile...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>

      {/* Last Updated */}
      <div className="flex items-center gap-2 text-xs text-[#899198]">
        <CheckCircle2 size={14} />
        Last updated: {formatDate(profile.updatedAt)}
      </div>
    </div>
  );
}
