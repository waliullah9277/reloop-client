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
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function getSafeCallbackUrl() {
    const callbackUrl = new URLSearchParams(window.location.search).get(
      "callbackUrl",
    );

    if (
      callbackUrl &&
      callbackUrl.startsWith("/") &&
      !callbackUrl.startsWith("//")
    ) {
      return callbackUrl;
    }

    return null;
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      setIsLoading(true);

      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Login failed. Please try again.");
        return;
      }

      const { data: sessionData, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !sessionData?.user) {
        toast.error("Unable to retrieve your account information.");
        return;
      }

      const role = sessionData.user.role?.toUpperCase();
      const sellerStatus = sessionData.user.sellerStatus?.toUpperCase();

      toast.success("Welcome back! Login successful.");

      if (role === "ADMIN") {
        router.replace("/dashboard/admin");
      } else if (role === "SELLER") {
        if (sellerStatus === "APPROVED") {
          router.replace("/dashboard/seller");
        } else {
          router.replace("/seller-status");
        }
      } else if (role === "USER") {
        const safeCallback = getSafeCallbackUrl();

        router.replace(safeCallback || "/dashboard/buyer");
      } else {
        toast.error("Your account role is not recognized.");
        await authClient.signOut();
        router.replace("/login");
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F6F4EE] p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-[#E2E0D8] bg-white lg:grid-cols-2">
        {/* LEFT BRAND SECTION */}
        <section className="relative hidden overflow-hidden bg-[#172B3A] p-10 text-white lg:flex lg:flex-col lg:justify-center xl:p-14">
          <div className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-[320px] w-[320px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full bg-[#D7F36B]/10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-xl py-12">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#D7F36B]">
              <Sparkles size={15} />A BETTER WAY TO SHOP
            </div>

            <h1 className="font-heading text-5xl font-bold leading-[1.13] tracking-tight xl:text-6xl">
              Good finds.
              <br />
              <span className="text-[#D7F36B]">Better second</span>
              <br />
              lives.
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-white/65">
              Discover products worth keeping, find great deals, and give
              quality items another chance to shine.
            </p>

            <div className="mt-12 grid max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <Leaf className="mb-4 text-[#D7F36B]" size={23} />
                <p className="font-heading text-lg font-semibold">
                  Shop smarter
                </p>
                <p className="mt-1 text-xs leading-5 text-white/50">
                  Find value in every purchase.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <Recycle className="mb-4 text-[#D7F36B]" size={23} />
                <p className="font-heading text-lg font-semibold">
                  Live better
                </p>
                <p className="mt-1 text-xs leading-5 text-white/50">
                  Give products a second life.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-20">
          <div className="w-full max-w-md">
            {/* MOBILE BRAND */}
            <Link
              href="/"
              className="mb-12 flex w-fit items-center gap-2 lg:hidden"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
                <Recycle size={22} />
              </div>
              <span className="font-heading text-2xl font-bold text-[#172B3A]">
                ReLoop<span className="text-[#E47B5D">.</span>
              </span>
            </Link>

            <div className="mb-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D7F36B]/40 text-[#172B3A]">
                <ShieldCheck size={25} />
              </div>

              <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#E47B5D]">
                WELCOME BACK
              </p>

              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
                Good to see you again.
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#65717A]">
                Sign in to continue exploring great finds on ReLoop.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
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
                  className="h-12 rounded-xl border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A]"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#172B3A]"
                  >
                    Password
                  </Label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#65717A] transition-colors hover:text-[#E47B5D]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl border-[#E2E0D8] bg-[#FAF9F6] px-4 pr-12 text-sm text-[#172B3A] placeholder:text-[#9AA1A5] focus-visible:ring-[#172B3A]"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#879197] transition-colors hover:text-[#172B3A]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="group h-12 w-full rounded-xl bg-[#172B3A] text-sm font-semibold text-white transition-all hover:bg-[#263F50] disabled:opacity-70"
              >
                {isLoading ? "Signing in..." : "Sign in to ReLoop"}

                {!isLoading && (
                  <ArrowRight
                    size={18}
                    className="ml-2 transition-transform group-hover:translate-x-1"
                  />
                )}
              </Button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#EAE8E0]" />
              <span className="text-xs text-[#9AA1A5]">NEW TO RELOOP?</span>
              <div className="h-px flex-1 bg-[#EAE8E0]" />
            </div>

            <p className="text-center text-sm text-[#65717A]">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#172B3A] underline decoration-[#D7F36B] decoration-2 underline-offset-4 transition-colors hover:text-[#E47B5D]"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-10 text-center text-xs leading-6 text-[#9AA1A5]">
              By continuing, you agree to ReLoop&apos;s Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
