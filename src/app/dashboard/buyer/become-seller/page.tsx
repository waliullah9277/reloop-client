"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Store,
  Building2,
  FileText,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import {
  applyToBecomeSeller,
  getMySellerApplication,
  type SellerApplication,
} from "@/services/seller-application.service";

export default function BecomeSellerPage() {
  const router = useRouter();

  const [application, setApplication] = useState<SellerApplication | null>(
    null,
  );

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /* -------------------------------------------------------
     LOAD APPLICATION
  ------------------------------------------------------- */

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getMySellerApplication();

      setApplication(result);

      setBusinessName(result.businessName || "");
      setBusinessDescription(result.businessDescription || "");

      if (result.status === "PENDING") {
        router.replace("/seller-status");
        return;
      }

      if (result.status === "APPROVED") {
        router.replace("/dashboard/seller");
        return;
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load seller application.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  /* -------------------------------------------------------
     SUBMIT APPLICATION
  ------------------------------------------------------- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    const trimmedBusinessName = businessName.trim();
    const trimmedDescription = businessDescription.trim();

    if (trimmedBusinessName.length < 2 || trimmedBusinessName.length > 100) {
      toast.error("Business name must be between 2 and 100 characters.");
      return;
    }

    if (trimmedDescription.length < 20 || trimmedDescription.length > 1000) {
      toast.error(
        "Business description must be between 20 and 1000 characters.",
      );
      return;
    }

    try {
      setSubmitting(true);

      await applyToBecomeSeller({
        businessName: trimmedBusinessName,
        businessDescription: trimmedDescription,
      });

      toast.success("Seller application submitted successfully.");

      // The backend changes this account to SELLER / PENDING.
      // Reloading makes the new role available to the status page.
      window.location.assign("/seller-status");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to submit seller application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* -------------------------------------------------------
     LOADING
  ------------------------------------------------------- */

  if (loading) {
    return (
      <section className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={34}
            className="mx-auto animate-spin text-[#172B3A]"
          />

          <p className="mt-4 text-sm text-[#65717A]">
            Loading seller application...
          </p>
        </div>
      </section>
    );
  }

  /* -------------------------------------------------------
     ERROR
  ------------------------------------------------------- */

  if (error && !application) {
    return (
      <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#E2E0D8] bg-white p-7 text-center">
        <AlertCircle size={38} className="text-red-500" />

        <h2 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Unable to Load Application
        </h2>

        <p className="mt-2 max-w-md text-sm text-[#65717A]">{error}</p>

        <button
          type="button"
          onClick={() => void loadApplication()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#263F50]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </section>
    );
  }

  const isRejected = application?.status === "REJECTED";

  /* -------------------------------------------------------
     FORM
  ------------------------------------------------------- */

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Heading */}
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
          Seller Program
        </p>

        <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
          Become a Seller
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#65717A]">
          Turn your ReLoop account into a seller account and start listing
          products in the marketplace.
        </p>
      </section>

      {/* Rejected notice */}
      {isRejected && (
        <section className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
          <AlertCircle size={21} className="mt-0.5 shrink-0 text-red-600" />

          <div>
            <h2 className="font-semibold text-red-800">
              Previous application was rejected
            </h2>

            <p className="mt-1 text-sm leading-6 text-red-700">
              You can update your business information and submit another
              application.
            </p>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/35 text-[#172B3A]">
            <Building2 size={20} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-[#172B3A]">01. Apply</h3>

          <p className="mt-2 text-xs leading-5 text-[#65717A]">
            Submit your business name and description.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <ShieldCheck size={20} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-[#172B3A]">02. Verify</h3>

          <p className="mt-2 text-xs leading-5 text-[#65717A]">
            Upload your profile image and National ID.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <Store size={20} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-[#172B3A]">
            03. Start Selling
          </h3>

          <p className="mt-2 text-xs leading-5 text-[#65717A]">
            Get Seller Dashboard access after Admin approval.
          </p>
        </div>
      </section>

      {/* Application Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
            <FileText size={21} />
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Business Application
            </h2>

            <p className="mt-1 text-xs text-[#899198]">
              Provide your store information.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Business Name */}
          <div>
            <label
              htmlFor="businessName"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Business / Store Name
            </label>

            <input
              id="businessName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="Enter your business or store name"
              className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] px-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
            />

            <p className="mt-1.5 text-[11px] text-[#899198]">
              2–100 characters.
            </p>
          </div>

          {/* Business Description */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="businessDescription"
                className="block text-sm font-semibold text-[#172B3A]"
              >
                Business Description
              </label>

              <span className="text-[11px] text-[#899198]">
                {businessDescription.length}/1000
              </span>
            </div>

            <textarea
              id="businessDescription"
              required
              minLength={20}
              maxLength={1000}
              rows={6}
              value={businessDescription}
              onChange={(event) => setBusinessDescription(event.target.value)}
              placeholder="Describe your business, the products you plan to sell, and what buyers can expect..."
              className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] px-4 py-3 text-sm leading-6 text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
            />

            <p className="mt-1.5 text-[11px] text-[#899198]">
              20–1000 characters.
            </p>
          </div>
        </div>

        {/* Verification Note */}
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#F6F4EE] p-4">
          <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#60751D]" />

          <p className="text-xs leading-5 text-[#65717A]">
            After submitting this application, you will be directed to the
            seller verification page to upload your profile image and NID
            document. Your seller account remains pending until an administrator
            approves it.
          </p>
        </div>

        {/* Submit */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/dashboard/buyer"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-[#E2E0D8] px-5 text-sm font-semibold text-[#65717A] transition hover:bg-[#F6F4EE]"
          >
            Back to Dashboard
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-6 text-sm font-bold text-white transition hover:bg-[#29465b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Submit Seller Application
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>

      <p className="flex items-center justify-center gap-2 text-center text-xs text-[#899198]">
        <Clock3 size={14} />
        Seller access is available only after Admin approval.
      </p>
    </div>
  );
}
