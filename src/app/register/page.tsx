"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Eye,
  EyeOff,
  ImagePlus,
  Leaf,
  Recycle,
  Sparkles,
  ShoppingBag,
  Store,
  UserPlus,
  Check,
  X,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AccountType = "BUYER" | "SELLER";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

interface ProfileImageUploadResponse {
  success: boolean;
  message: string;
  data?: {
    profileImage: string;
    image: string;
  };
}

export default function RegisterPage() {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // FORM STATES
  // ==========================================

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ==========================================
  // PROFILE IMAGE STATES
  // ==========================================

  const [profileImage, setProfileImage] = useState<File | null>(null);

  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );

  // ==========================================
  // ACCOUNT TYPE
  // ==========================================

  const [accountType, setAccountType] = useState<AccountType>("BUYER");

  // ==========================================
  // PASSWORD VISIBILITY
  // ==========================================

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ==========================================
  // LOADING
  // ==========================================

  const [isLoading, setIsLoading] = useState(false);

  // ==========================================
  // PROFILE IMAGE PREVIEW
  // ==========================================

  useEffect(() => {
    if (!profileImage) {
      setProfileImagePreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(profileImage);

    setProfileImagePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profileImage]);

  // ==========================================
  // PASSWORD VALIDATION
  // ==========================================

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character (!@#$...)",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const isPasswordValid = passwordRules.every((rule) => rule.valid);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  // ==========================================
  // SELECT PROFILE IMAGE
  // ==========================================

  const handleProfileImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // File type validation
    if (!ALLOWED_PROFILE_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only JPEG, PNG, WebP and AVIF images are allowed.");

      event.target.value = "";
      return;
    }

    // File size validation
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      toast.error("Profile image cannot exceed 5 MB.");

      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      toast.error("Selected image is empty.");

      event.target.value = "";
      return;
    }

    setProfileImage(file);
  };

  // ==========================================
  // REMOVE PROFILE IMAGE
  // ==========================================

  const handleRemoveProfileImage = () => {
    setProfileImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ==========================================
  // UPLOAD PROFILE IMAGE TO SERVER
  // ==========================================

  const uploadProfileImage = async (file: File) => {
    const formData = new FormData();

    formData.append("profileImage", file);

    const result = await apiRequest<ProfileImageUploadResponse>(
      `${API_BASE_URL}/api/profile/image`,
      {
        method: "PATCH",
        body: formData,
      },
    );

    return result;
  };

  // ==========================================
  // REDIRECT AFTER REGISTRATION
  // ==========================================

  const redirectAfterRegistration = () => {
    if (accountType === "SELLER") {
      router.replace("/seller-status");
    } else {
      router.replace("/");
    }

    router.refresh();
  };

  // ==========================================
  // REGISTER
  // ==========================================

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) return;

    // Name validation
    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // Profile image validation
    if (!profileImage) {
      toast.error("Please upload your profile image.");
      return;
    }

    // Password validation
    if (!isPasswordValid) {
      toast.error("Please meet all password requirements.");
      return;
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      // ========================================
      // STEP 1: CREATE BETTER AUTH ACCOUNT
      // ========================================

      const { error } = await authClient.signUp.email({
        name: name.trim(),

        email: email.trim().toLowerCase(),

        password,

        accountType,

        role: accountType === "SELLER" ? "SELLER" : "USER",

        sellerStatus: accountType === "SELLER" ? "PENDING" : "NOT_APPLICABLE",
      });

      if (error) {
        toast.error(error.message || "Registration failed. Please try again.");

        return;
      }

      // ========================================
      // STEP 2: UPLOAD PROFILE IMAGE
      // ========================================

      try {
        await uploadProfileImage(profileImage);
      } catch (uploadError) {
        console.error("Registration profile image upload failed:", uploadError);

        toast.error(
          "Your account was created, but profile image upload failed. Please upload it later from Profile Settings.",
          {
            duration: 6000,
          },
        );

        // Account has already been created.
        // Never retry registration here.
        redirectAfterRegistration();

        return;
      }

      // ========================================
      // STEP 3: SUCCESS
      // ========================================

      toast.success(
        accountType === "SELLER"
          ? "Seller account created and profile image uploaded successfully!"
          : "Buyer account created and profile image uploaded successfully!",
      );

      // Seller must complete seller verification.
      redirectAfterRegistration();
    } catch (error) {
      console.error("Registration error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#F6F4EE] p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-[#E2E0D8] bg-white lg:grid-cols-2">
        {/* =====================================
            LEFT BRAND SECTION
        ===================================== */}

        <section className="relative hidden overflow-hidden bg-[#172B3A] p-10 text-white lg:flex lg:flex-col lg:justify-center xl:p-14">
          <div className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-20 -top-20 h-[320px] w-[320px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full bg-[#D7F36B]/10 blur-3xl" />

          <div className="relative z-10 max-w-xl py-12">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#D7F36B]">
              <Sparkles size={15} />
              YOUR NEXT GREAT FIND STARTS HERE
            </div>

            <h1 className="font-heading text-5xl font-bold leading-[1.13] tracking-tight xl:text-6xl">
              Make room
              <br />
              for <span className="text-[#D7F36B]">better</span>
              <br />
              possibilities.
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-white/65">
              Join a community where great products find new owners and smart
              shopping creates more value.
            </p>

            <div className="mt-12 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D7F36B]">
                  <Leaf size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Discover great products
                  </p>

                  <p className="mt-1 text-xs text-white/50">
                    Find quality items at better prices.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D7F36B]">
                  <Recycle size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Give products a new life
                  </p>

                  <p className="mt-1 text-xs text-white/50">
                    Sell items you no longer need.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            RIGHT REGISTER SECTION
        ===================================== */}

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-20">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}

            <Link
              href="/"
              className="mb-10 flex w-fit items-center gap-2 lg:hidden"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
                <Recycle size={22} />
              </div>

              <span className="font-heading text-2xl font-bold text-[#172B3A]">
                ReLoop<span className="text-[#E47B5D]">.</span>
              </span>
            </Link>

            {/* Heading */}

            <div className="mb-7">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D7F36B]/40 text-[#172B3A]">
                <UserPlus size={25} />
              </div>

              <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#E47B5D]">
                JOIN THE COMMUNITY
              </p>

              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
                Create your account.
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#65717A]">
                Choose how you want to use ReLoop and get started.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              {/* =================================
                  ACCOUNT TYPE
              ================================= */}

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172B3A]">
                  Account type
                </Label>

                <div className="grid grid-cols-2 gap-3">
                  {/* BUYER */}

                  <button
                    type="button"
                    onClick={() => setAccountType("BUYER")}
                    disabled={isLoading}
                    aria-pressed={accountType === "BUYER"}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                      accountType === "BUYER"
                        ? "border-[#172B3A] bg-[#172B3A]/5"
                        : "border-[#E2E0D8] bg-[#FAF9F6] hover:border-[#172B3A]/40"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        accountType === "BUYER"
                          ? "bg-[#D7F36B] text-[#172B3A]"
                          : "bg-[#EAE8E0] text-[#65717A]"
                      }`}
                    >
                      <ShoppingBag size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#172B3A]">Buyer</p>

                      <p className="mt-0.5 text-[11px] text-[#879197]">
                        Shop products
                      </p>
                    </div>
                  </button>

                  {/* SELLER */}

                  <button
                    type="button"
                    onClick={() => setAccountType("SELLER")}
                    disabled={isLoading}
                    aria-pressed={accountType === "SELLER"}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                      accountType === "SELLER"
                        ? "border-[#172B3A] bg-[#172B3A]/5"
                        : "border-[#E2E0D8] bg-[#FAF9F6] hover:border-[#172B3A]/40"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        accountType === "SELLER"
                          ? "bg-[#D7F36B] text-[#172B3A]"
                          : "bg-[#EAE8E0] text-[#65717A]"
                      }`}
                    >
                      <Store size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#172B3A]">Seller</p>

                      <p className="mt-0.5 text-[11px] text-[#879197]">
                        Sell products
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* =================================
                  PROFILE IMAGE UPLOAD
              ================================= */}

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-[#172B3A]">
                  Profile picture
                  <span className="ml-1 text-[#E47B5D]">*</span>
                </Label>

                <div className="flex items-center gap-4 rounded-2xl border border-dashed border-[#172B3A]/20 bg-[#FAF9F6] p-4">
                  {/* Image Preview */}

                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-[#EAE8E0]">
                    {profileImagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profileImagePreview}
                        alt="Profile image preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-[#879197]">
                        <ImagePlus size={26} />

                        <span className="text-[9px] font-semibold">
                          No image
                        </span>
                      </div>
                    )}

                    {profileImage && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition hover:bg-black/35 hover:opacity-100">
                        <Check size={20} className="text-white" />
                      </div>
                    )}
                  </div>

                  {/* Upload Controls */}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#172B3A]">
                      {profileImage ? profileImage.name : "Upload your photo"}
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#879197]">
                      JPEG, PNG, WebP or AVIF.
                      <br />
                      Maximum file size 5 MB.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        id="profileImage"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleProfileImageChange}
                        disabled={isLoading}
                        className="sr-only"
                      />

                      <label
                        htmlFor="profileImage"
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#172B3A] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#294557] ${
                          isLoading ? "pointer-events-none opacity-50" : ""
                        }`}
                      >
                        <ImagePlus size={14} />

                        {profileImage ? "Change photo" : "Choose photo"}
                      </label>

                      {profileImage && (
                        <button
                          type="button"
                          onClick={handleRemoveProfileImage}
                          disabled={isLoading}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-[#E47B5D] transition hover:bg-[#E47B5D]/10"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {!profileImage && (
                  <p className="text-[11px] text-[#879197]">
                    A profile picture is required to create your account.
                  </p>
                )}
              </div>

              {/* =================================
                  FULL NAME
              ================================= */}

              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-sm font-semibold text-[#172B3A]"
                >
                  Full name
                </Label>

                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  className="h-11 rounded-xl border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A]"
                  required
                  minLength={2}
                />
              </div>

              {/* =================================
                  EMAIL
              ================================= */}

              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-semibold text-[#172B3A]"
                >
                  Email address
                </Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="h-11 rounded-xl border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A]"
                  required
                />
              </div>

              {/* =================================
                  PASSWORD
              ================================= */}

              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-semibold text-[#172B3A]"
                >
                  Password
                </Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="h-11 rounded-xl border-[#E2E0D8] bg-[#FAF9F6] px-4 pr-12 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A]"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={isLoading}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#879197] transition-colors hover:text-[#172B3A]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] p-3">
                    <p className="mb-3 text-xs font-semibold text-[#172B3A]">
                      Password requirements
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {passwordRules.map((rule) => (
                        <div
                          key={rule.label}
                          className="flex items-center gap-2"
                        >
                          {rule.valid ? (
                            <Check
                              size={14}
                              className="shrink-0 text-green-600"
                            />
                          ) : (
                            <X size={14} className="shrink-0 text-[#A0A5A8]" />
                          )}

                          <span
                            className={`text-[11px] ${
                              rule.valid
                                ? "font-medium text-green-700"
                                : "text-[#879197]"
                            }`}
                          >
                            {rule.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E2E0D8]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isPasswordValid ? "bg-green-600" : "bg-[#E47B5D]"
                        }`}
                        style={{
                          width: `${
                            (passwordRules.filter((rule) => rule.valid).length /
                              passwordRules.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* =================================
                  CONFIRM PASSWORD
              ================================= */}

              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-semibold text-[#172B3A]"
                >
                  Confirm password
                </Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    className={`h-11 rounded-xl bg-[#FAF9F6] px-4 pr-12 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A] ${
                      confirmPassword.length > 0
                        ? passwordsMatch
                          ? "border-green-500"
                          : "border-[#E47B5D]"
                        : "border-[#E2E0D8]"
                    }`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={isLoading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#879197] transition-colors hover:text-[#172B3A]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`flex items-center gap-1.5 text-xs ${
                      passwordsMatch ? "text-green-700" : "text-[#E47B5D]"
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <Check size={13} />
                        Passwords match.
                      </>
                    ) : (
                      <>
                        <X size={13} />
                        Passwords do not match.
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* =================================
                  REGISTER BUTTON
              ================================= */}

              <Button
                type="submit"
                disabled={isLoading}
                className="group mt-2 h-12 w-full rounded-xl bg-[#172B3A] text-sm font-semibold text-white transition-all hover:bg-[#263F50] disabled:opacity-70"
              >
                {isLoading ? (
                  "Creating account and uploading image..."
                ) : (
                  <>
                    Create my {accountType === "SELLER" ? "seller" : "buyer"}{" "}
                    account
                    <ArrowRight
                      size={18}
                      className="ml-2 transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </Button>
            </form>

            {/* =================================
                LOGIN LINK
            ================================= */}

            <p className="mt-7 text-center text-sm text-[#65717A]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#172B3A] underline decoration-[#D7F36B] decoration-2 underline-offset-4 transition-colors hover:text-[#E47B5D]"
              >
                Sign in
              </Link>
            </p>

            {/* =================================
                SECURITY NOTE
            ================================= */}

            <div className="mt-8 flex items-start justify-center gap-2 text-center">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-[#879197]"
              />

              <p className="max-w-sm text-xs leading-6 text-[#9AA1A5]">
                Your account information and profile image are protected. By
                creating an account, you agree to ReLoop's Terms of Service and
                Privacy Policy.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
