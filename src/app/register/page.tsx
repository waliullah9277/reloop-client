"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Recycle,
  Sparkles,
  ShoppingBag,
  Store,
  UserPlus,
  Check,
  X,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AccountType = "BUYER" | "SELLER";

export default function RegisterPage() {
  const router = useRouter();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Account type
  const [accountType, setAccountType] = useState<AccountType>("BUYER");

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Password validation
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

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        accountType,
      });

      if (error) {
        toast.error(error.message || "Registration failed. Please try again.");
        return;
      }

      toast.success(
        accountType === "SELLER"
          ? "Seller account created successfully!"
          : "Buyer account created successfully!",
      );

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Registration error:", error);

      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F6F4EE] p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-[#E2E0D8] bg-white lg:grid-cols-2">
        {/* =====================================
            LEFT BRAND SECTION
        ===================================== */}

        <section className="relative hidden overflow-hidden bg-[#172B3A] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-20 -top-20 h-[320px] w-[320px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full bg-[#D7F36B]/10 blur-3xl" />

          {/* Brand */}
          <Link
            href="/"
            className="relative z-10 flex w-fit items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D7F36B] text-[#172B3A]">
              <Recycle size={24} strokeWidth={2.5} />
            </div>

            <span className="font-heading text-2xl font-bold tracking-tight">
              ReLoop<span className="text-[#D7F36B]">.</span>
            </span>
          </Link>

          {/* Main content */}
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

            {/* Benefits */}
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

          {/* Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/40">
            <span>© 2026 ReLoop</span>
            <span>Buy Smart. Sell Again.</span>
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
              {/* =====================================
                  ACCOUNT TYPE SELECTION
              ===================================== */}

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

              {/* =====================================
                  FULL NAME
              ===================================== */}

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

              {/* =====================================
                  EMAIL
              ===================================== */}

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

              {/* =====================================
                  PASSWORD
              ===================================== */}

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
                    aria-pressed={showPassword}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#879197] transition-colors hover:text-[#172B3A]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Password strength requirements */}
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
                          passwordRules.filter((rule) => rule.valid).length ===
                          5
                            ? "bg-green-600"
                            : "bg-[#E47B5D]"
                        }`}
                        style={{
                          width: `${
                            (passwordRules.filter((rule) => rule.valid).length /
                              5) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* =====================================
                  CONFIRM PASSWORD
              ===================================== */}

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
                    aria-pressed={showConfirmPassword}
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

              {/* =====================================
                  SUBMIT BUTTON
              ===================================== */}

              <Button
                type="submit"
                disabled={isLoading}
                className="group mt-2 h-12 w-full rounded-xl bg-[#172B3A] text-sm font-semibold text-white transition-all hover:bg-[#263F50] disabled:opacity-70"
              >
                {isLoading ? (
                  "Creating account..."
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

            {/* =====================================
                LOGIN LINK
            ===================================== */}

            <p className="mt-7 text-center text-sm text-[#65717A]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#172B3A] underline decoration-[#D7F36B] decoration-2 underline-offset-4 transition-colors hover:text-[#E47B5D]"
              >
                Sign in
              </Link>
            </p>

            {/* Security note */}
            <div className="mt-8 flex items-start justify-center gap-2 text-center">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-[#879197]"
              />

              <p className="max-w-sm text-xs leading-6 text-[#9AA1A5]">
                Your account information is protected. By creating an account,
                you agree to ReLoop's Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
