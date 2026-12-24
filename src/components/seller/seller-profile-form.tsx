"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  FileCheck,
  FileText,
  ImagePlus,
  LoaderCircle,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  getSellerProfile,
  updateSellerProfile,
  type SellerProfile,
  type UpdateSellerProfileInput,
} from "@/services/seller-profile.service";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const NID_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
];

const initialForm: UpdateSellerProfileInput = {
  name: "",
  phone: "",
  businessName: "",
  businessDescription: "",
};

interface SellerProfileFormProps {
  onSaved?: (profile: SellerProfile) => void;
}

export default function SellerProfileForm({ onSaved }: SellerProfileFormProps) {
  const [profile, setProfile] = useState<SellerProfile | null>(null);

  const [form, setForm] = useState<UpdateSellerProfileInput>(initialForm);

  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);

  const [nidDocumentFile, setNidDocumentFile] = useState<File | null>(null);

  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* -------------------------------------------------------
     LOAD PROFILE
  ------------------------------------------------------- */

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getSellerProfile();

      setProfile(result);

      setForm({
        name: result.name || "",
        phone: result.phone || "",
        businessName: result.businessName || "",
        businessDescription: result.businessDescription || "",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load seller profile.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  // Clean up locally-created preview URLs.
  useEffect(() => {
    return () => {
      if (profileImagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);

  /* -------------------------------------------------------
     INPUT HANDLING
  ------------------------------------------------------- */

  function handleTextChange(
    field: keyof UpdateSellerProfileInput,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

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

  function handleNidDocumentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!NID_DOCUMENT_TYPES.includes(file.type)) {
      toast.error("NID must be a JPG, PNG, WebP, AVIF or PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("NID document must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setNidDocumentFile(file);
  }

  /* -------------------------------------------------------
     SAVE PROFILE
  ------------------------------------------------------- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || saving) return;

    const name = form.name.trim();
    const phone = form.phone.trim();
    const businessName = form.businessName.trim();
    const businessDescription = form.businessDescription.trim();

    if (name.length < 2 || name.length > 80) {
      toast.error("Full name must be between 2 and 80 characters.");
      return;
    }

    if (phone.length > 20) {
      toast.error("Phone number cannot exceed 20 characters.");
      return;
    }

    if (businessName.length < 2 || businessName.length > 100) {
      toast.error("Business name must be between 2 and 100 characters.");
      return;
    }

    if (businessDescription.length < 20 || businessDescription.length > 1000) {
      toast.error(
        "Business description must be between 20 and 1000 characters.",
      );
      return;
    }

    if (!profile.hasNidDocument && !nidDocumentFile) {
      toast.error("NID document is required for seller verification.");
      return;
    }

    try {
      setSaving(true);

      const updatedProfile = await updateSellerProfile({
        name,
        phone,
        businessName,
        businessDescription,
        profileImageFile,
        nidDocumentFile,
      });

      setProfile(updatedProfile);

      setForm({
        name: updatedProfile.name || "",
        phone: updatedProfile.phone || "",
        businessName: updatedProfile.businessName || "",
        businessDescription: updatedProfile.businessDescription || "",
      });

      setProfileImageFile(null);
      setNidDocumentFile(null);
      setProfileImagePreview(null);

      onSaved?.(updatedProfile);

      toast.success("Profile and verification information saved successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to save seller profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* -------------------------------------------------------
     LOADING
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-7 w-52 animate-pulse rounded bg-[#E2E0D8]" />

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-6">
          <div className="space-y-5 animate-pulse">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-3 w-28 rounded bg-[#E2E0D8]" />
                <div className="h-12 w-full rounded-xl bg-[#E2E0D8]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     ERROR
  ------------------------------------------------------- */

  if (error && !profile) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-5 py-14 text-center">
        <AlertCircle size={38} className="text-red-500" />

        <h2 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Unable to Load Profile
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#65717A]">
          {error}
        </p>

        <button
          type="button"
          onClick={() => void fetchProfile()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29465b]"
        >
          <Upload size={15} />
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const imageSource = profileImagePreview || profile.profileImage || "";

  /* -------------------------------------------------------
     FORM
  ------------------------------------------------------- */

  return (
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
              This image will represent your seller account.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E0D8] bg-[#F6F4EE]">
            {imageSource ? (
              <Image
                src={imageSource}
                alt="Seller profile preview"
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
              htmlFor="seller-profile-image"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE]"
            >
              <Upload size={16} />
              Choose Profile Image
            </label>

            <input
              id="seller-profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleProfileImageChange}
              className="sr-only"
            />

            <p className="mt-2 text-xs text-[#899198]">
              JPEG, PNG, WebP or AVIF. Maximum 5 MB.
            </p>

            {profileImageFile && (
              <p className="mt-2 truncate text-xs font-medium text-[#60751D]">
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

            <p className="mt-1 text-xs text-[#899198]">Your account details</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div>
            <label
              htmlFor="seller-name"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899198]"
              />

              <input
                id="seller-name"
                value={form.name}
                onChange={(event) =>
                  handleTextChange("name", event.target.value)
                }
                maxLength={80}
                required
                className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] pl-10 pr-4 text-sm text-[#172B3A] outline-none transition focus:border-[#172B3A]"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="seller-email"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899198]"
              />

              <input
                id="seller-email"
                value={profile.email}
                disabled
                className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E2E0D8] bg-gray-100 pl-10 pr-4 text-sm text-gray-500 outline-none"
              />
            </div>
          </div>

          {/* Phone */}
          <div className="sm:col-span-2">
            <label
              htmlFor="seller-phone"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899198]"
              />

              <input
                id="seller-phone"
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  handleTextChange("phone", event.target.value)
                }
                maxLength={20}
                className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] pl-10 pr-4 text-sm text-[#172B3A] outline-none transition focus:border-[#172B3A]"
                placeholder="Enter your phone number"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Business Information */}
      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <Building2 size={20} />
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Business Information
            </h2>

            <p className="mt-1 text-xs text-[#899198]">
              Information about your ReLoop store
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="business-name"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Business / Store Name
            </label>

            <input
              id="business-name"
              value={form.businessName}
              onChange={(event) =>
                handleTextChange("businessName", event.target.value)
              }
              maxLength={100}
              required
              className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] px-4 text-sm text-[#172B3A] outline-none transition focus:border-[#172B3A]"
              placeholder="Enter your store name"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="business-description"
                className="block text-sm font-semibold text-[#172B3A]"
              >
                Business Description
              </label>

              <span className="text-[11px] text-[#899198]">
                {form.businessDescription.length}/1000
              </span>
            </div>

            <textarea
              id="business-description"
              value={form.businessDescription}
              onChange={(event) =>
                handleTextChange("businessDescription", event.target.value)
              }
              maxLength={1000}
              rows={5}
              required
              className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] px-4 py-3 text-sm leading-6 text-[#172B3A] outline-none transition focus:border-[#172B3A]"
              placeholder="Tell buyers about your store and products..."
            />

            <p className="mt-1.5 text-[11px] text-[#899198]">
              Minimum 20 characters.
            </p>
          </div>
        </div>
      </section>

      {/* NID Verification */}
      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              NID Verification
            </h2>

            <p className="mt-1 text-xs text-[#899198]">
              Submit your National ID for seller verification.
            </p>
          </div>
        </div>

        {profile.hasNidDocument ? (
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700">
              <FileCheck size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-emerald-800">
                NID Document Submitted
              </p>

              <p className="mt-1 truncate text-xs text-emerald-700">
                {profile.nidDocumentFileName || "Verification document"}
              </p>

              {profile.nidDocumentUploadedAt && (
                <p className="mt-1 text-[11px] text-emerald-700">
                  Uploaded:{" "}
                  {new Date(profile.nidDocumentUploadedAt).toLocaleDateString(
                    "en-BD",
                  )}
                </p>
              )}
            </div>

            <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
          </div>
        ) : (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
              <AlertCircle size={17} />
              NID document is required
            </div>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              Upload your NID before submitting your seller verification
              information.
            </p>
          </div>
        )}

        <label
          htmlFor="seller-nid-document"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D7D4C9] bg-[#FAFAF7] px-5 py-8 text-center transition hover:border-[#172B3A] hover:bg-[#F6F4EE]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#172B3A] shadow-sm">
            <Upload size={22} />
          </div>

          <p className="mt-3 text-sm font-semibold text-[#172B3A]">
            {profile.hasNidDocument
              ? "Replace NID Document"
              : "Upload NID Document"}
          </p>

          <p className="mt-1 text-xs text-[#899198]">
            JPG, PNG, WebP, AVIF or PDF · Maximum 5 MB
          </p>

          <input
            id="seller-nid-document"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.avif,.pdf,image/jpeg,image/png,image/webp,image/avif,application/pdf"
            onChange={handleNidDocumentChange}
            className="sr-only"
          />
        </label>

        {nidDocumentFile && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#E2E0D8] bg-white p-3">
            <FileText size={20} className="shrink-0 text-[#E47B5D]" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#172B3A]">
                {nidDocumentFile.name}
              </p>

              <p className="text-xs text-[#899198]">
                {(nidDocumentFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>

            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          </div>
        )}

        <p className="mt-3 text-xs leading-5 text-[#899198]">
          Your NID is stored privately and is only accessible to authorized
          ReLoop administrators for verification.
        </p>
      </section>

      {/* Save */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#899198]">
          Your changes will be saved to your ReLoop seller account.
        </p>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-6 text-sm font-bold text-white transition hover:bg-[#29465b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              Save Profile & Submit NID
            </>
          )}
        </button>
      </div>
    </form>
  );
}
