"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  CheckCircle2,
  XCircle,
  Recycle,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import SellerProfileForm from "@/components/seller/seller-profile-form";

export default function SellerStatusPage() {
  const router = useRouter();
  const [status, setStatus] = useState("LOADING");

  useEffect(() => {
    let isActive = true;

    async function checkSellerStatus() {
      try {
        const { data, error } = await authClient.getSession();

        if (!isActive) return;

        if (error || !data?.user) {
          router.replace("/login");
          return;
        }

        const role = data.user.role?.toUpperCase();

        const sellerStatus = data.user.sellerStatus?.toUpperCase() || "PENDING";

        if (role === "ADMIN") {
          router.replace("/dashboard/admin");
          return;
        }

        // Rejected users return to Buyer Dashboard.
        // They can submit a new application from Become a Seller.
        if (role === "USER") {
          router.replace("/dashboard/buyer");
          return;
        }

        if (role !== "SELLER") {
          router.replace("/");
          return;
        }

        if (sellerStatus === "APPROVED") {
          router.replace("/dashboard/seller");
          return;
        }

        setStatus(sellerStatus);
      } catch (error) {
        console.error("Unable to check seller status:", error);

        if (isActive) {
          setStatus("ERROR");
        }
      }
    }

    void checkSellerStatus();

    return () => {
      isActive = false;
    };
  }, [router]);

  const isRejected = status === "REJECTED";

  return (
    <main className="min-h-screen bg-[#F6F4EE] px-4 py-10">
      <div className="mx-auto w-full max-w-4xl">
        {/* Brand */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
              <Recycle size={24} />
            </span>

            <span className="font-heading text-2xl font-bold text-[#172B3A]">
              ReLoop<span className="text-[#E47B5D]">.</span>
            </span>
          </Link>
        </div>

        {/* Loading */}
        {status === "LOADING" ? (
          <section className="rounded-3xl border border-[#E2E0D8] bg-white px-6 py-14 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EE] text-[#172B3A]">
              <Clock3 size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Checking Your Seller Account
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Please wait while we check your seller account status.
            </p>
          </section>
        ) : status === "ERROR" ? (
          /* Error */
          <section className="rounded-3xl border border-[#E2E0D8] bg-white px-6 py-14 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Unable to Check Status
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Something went wrong while checking your seller account. Please
              try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-7 rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
            >
              Try Again
            </button>
          </section>
        ) : isRejected ? (
          /* Rejected */
          <section className="rounded-3xl border border-[#E2E0D8] bg-white px-6 py-12 text-center sm:px-10">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Application Not Approved
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-gray-500">
              Your seller application was not approved. You can return to your
              Buyer Dashboard and submit another application after reviewing
              your business information.
            </p>

            <Link
              href="/dashboard/buyer/become-seller"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
            >
              Apply Again
            </Link>
          </section>
        ) : (
          /* Pending Seller Verification */
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#E2E0D8] bg-white px-6 py-8 text-center shadow-sm sm:px-10">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30 text-[#172B3A]">
                <Clock3 size={30} />
              </div>

              <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                <Clock3 size={13} />
                Application Pending
              </span>

              <h1 className="mt-5 font-heading text-2xl font-bold text-[#172B3A]">
                Complete Your Seller Verification
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500">
                Your business application has been submitted. Complete your
                profile and submit your National ID document so the ReLoop admin
                team can review your application.
              </p>

              <div className="mx-auto mt-5 flex max-w-lg items-start gap-3 rounded-xl bg-[#F6F4EE] p-4 text-left">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-[#60751D]"
                />

                <p className="text-xs leading-5 text-[#65717A]">
                  Your NID is stored privately. Only authorized ReLoop
                  administrators can access it for seller verification.
                </p>
              </div>
            </section>

            {/* Profile and NID Submission */}
            <SellerProfileForm />

            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#65717A] transition hover:text-[#172B3A]"
              >
                <ArrowLeft size={15} />
                Back to Home
              </Link>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#172B3A] underline underline-offset-4 hover:text-[#E47B5D]"
              >
                <CheckCircle2 size={14} />
                Check Approval Status
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
