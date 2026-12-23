"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock3, CheckCircle2, XCircle, Recycle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SellerStatusPage() {
  const router = useRouter();
  const [status, setStatus] = useState("LOADING");

  useEffect(() => {
    let isActive = true;

    const checkSellerStatus = async () => {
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
    };

    checkSellerStatus();

    return () => {
      isActive = false;
    };
  }, [router]);

  const isRejected = status === "REJECTED";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F4EE] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-[#E2E0D8] bg-white p-8 text-center shadow-sm sm:p-10">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
            <Recycle size={24} />
          </span>

          <span className="font-heading text-2xl font-bold text-[#172B3A]">
            ReLoop<span className="text-[#E47B5D]">.</span>
          </span>
        </Link>

        {status === "LOADING" ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EE] text-[#172B3A]">
              <Clock3 size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Checking your application
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Please wait while we check your seller account status.
            </p>
          </>
        ) : status === "ERROR" ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Unable to check status
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Something went wrong while checking your application. Please
              refresh the page and try again.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-7 rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
            >
              Try Again
            </button>
          </>
        ) : isRejected ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={30} />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#172B3A]">
              Application Not Approved
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Unfortunately, your seller application has not been approved. You
              can contact our support team for more information.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30 text-[#172B3A]">
              <Clock3 size={30} />
            </div>

            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              Application Pending
            </span>

            <h1 className="mt-5 font-heading text-2xl font-bold text-[#172B3A]">
              Your Application Is Under Review
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Thank you for applying to become a ReLoop seller. Our admin team
              is reviewing your application. You will get access to seller
              features once your application is approved.
            </p>
          </>
        )}

        <div className="mt-8 border-t border-[#EAE8E0] pt-6">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
