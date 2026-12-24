"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  LoaderCircle,
  ShieldCheck,
  XCircle,
  Printer,
  ShoppingBag,
  CreditCard,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

import {
  getStripeSessionStatus,
  type PaymentSessionStatusResponse,
} from "@/services/order.service";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);

  const [payment, setPayment] = useState<
    PaymentSessionStatusResponse["data"] | null
  >(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      if (!sessionId) {
        setError("Payment session was not found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        let result: PaymentSessionStatusResponse | null = null;

        for (let attempt = 0; attempt < 3; attempt += 1) {
          result = await getStripeSessionStatus(sessionId);

          if (result?.data?.paymentStatus !== "PENDING") {
            break;
          }

          if (attempt < 2) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        }

        if (!active) return;

        if (!result?.data) {
          throw new Error("Payment verification returned an empty response.");
        }

        setPayment(result.data);

        if (result.data.paymentStatus === "PAID") {
          toast.success("Payment verified successfully.");
        } else if (result.data.paymentStatus === "FAILED") {
          toast.error("Your payment could not be completed.");
        }
      } catch (err) {
        console.error("Stripe payment verification error:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify your payment.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void verifyPayment();

    return () => {
      active = false;
    };
  }, [sessionId]);

  const formatCurrency = (amount: number, currency: string) => {
    try {
      return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: currency || "BDT",
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      return `${currency || "BDT"} ${amount.toLocaleString("en-BD")}`;
    }
  };

  function handlePrint() {
    window.print();
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F6F4EE] px-4 py-12">
      <section className="w-full max-w-2xl rounded-3xl border border-[#E2E0D8] bg-white p-6 shadow-sm sm:p-10">
        {loading ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30">
              <LoaderCircle size={32} className="animate-spin text-[#172B3A]" />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold text-[#172B3A]">
              Verifying your payment
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#65717A]">
              Please wait while ReLoop verifies your Stripe payment.
            </p>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={32} />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold text-[#172B3A]">
              Verification unavailable
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#65717A]">{error}</p>

            <Link
              href="/dashboard/buyer/orders"
              className="mt-7 inline-flex rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-bold text-white hover:bg-[#263F50]"
            >
              View My Orders
            </Link>
          </div>
        ) : payment?.paymentStatus === "PAID" ? (
          <>
            {/* Success Header */}
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={34} />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
                Payment Successful
              </p>

              <h1 className="mt-2 font-heading text-3xl font-bold text-[#172B3A]">
                Thank you for your order!
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#65717A]">
                Your Stripe payment has been verified successfully.
              </p>
            </div>

            {/* Receipt */}
            <div
              id="payment-receipt"
              className="mt-8 overflow-hidden rounded-2xl border border-[#E2E0D8]"
            >
              <div className="bg-[#172B3A] p-6 text-white">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">ReLoop</h2>
                    <p className="mt-1 text-xs text-white/60">
                      Payment Receipt
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A]">
                    <ShoppingBag size={24} />
                  </div>
                </div>

                <div className="mt-7">
                  <p className="text-xs text-white/60">Order Number</p>

                  <p className="mt-1 break-all text-lg font-bold">
                    {payment.orderNumber}
                  </p>
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#65717A]">Payment Status</span>

                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    PAID
                  </span>
                </div>

                <div className="border-t border-dashed border-[#E2E0D8]" />

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#899198]">
                    Buyer Information
                  </p>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                        <Mail size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] text-[#899198]">
                          Email Address
                        </p>

                        <p className="break-all text-sm font-semibold text-[#172B3A]">
                          {payment.buyerEmail || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-dashed border-[#E2E0D8]" />

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#899198]">
                    Order Information
                  </p>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#172B3A]">
                        {payment.productTitle}
                      </p>

                      <p className="mt-1 text-xs text-[#899198]">Quantity: 1</p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#172B3A]">
                      {formatCurrency(payment.amount, payment.currency)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E2E0D8]" />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#172B3A]">
                    Total Paid
                  </span>

                  <span className="text-xl font-bold text-[#172B3A]">
                    {formatCurrency(payment.amount, payment.currency)}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F6F4EE] p-4">
                  <div className="flex items-center gap-3">
                    <CreditCard size={19} className="text-[#635BFF]" />

                    <div>
                      <p className="text-sm font-bold text-[#172B3A]">
                        Payment Method
                      </p>

                      <p className="mt-1 text-xs text-[#65717A]">
                        Stripe Secure Checkout
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-center text-[11px] leading-5 text-[#899198]">
                  This receipt confirms that your payment was successfully
                  verified by ReLoop.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 print:hidden">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#172B3A]/15 bg-white px-5 py-3.5 text-sm font-bold text-[#172B3A] transition hover:bg-[#F6F4EE]"
              >
                <Printer size={17} />
                Print / Save PDF
              </button>

              <Link
                href="/dashboard/buyer/orders"
                className="inline-flex items-center justify-center rounded-xl bg-[#172B3A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#263F50]"
              >
                View My Orders
              </Link>
            </div>
          </>
        ) : payment?.paymentStatus === "FAILED" ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={34} />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold text-[#172B3A]">
              Payment unsuccessful
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#65717A]">
              Your payment was not completed. You can return to the marketplace
              and try again.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-bold text-white hover:bg-[#263F50]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock3 size={32} />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold text-[#172B3A]">
              Payment is processing
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#65717A]">
              Your payment has not been confirmed yet. Please check your orders
              again shortly.
            </p>

            <Link
              href="/dashboard/buyer/orders"
              className="mt-7 inline-flex rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-bold text-white hover:bg-[#263F50]"
            >
              View My Orders
            </Link>
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-[11px] text-[#899198] print:hidden">
          <ShieldCheck size={14} />
          Payment verification is handled securely by ReLoop.
        </p>
      </section>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          #payment-receipt,
          #payment-receipt * {
            visibility: visible;
          }

          #payment-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: 1px solid #ddd;
          }

          @page {
            margin: 15mm;
          }
        }
      `}</style>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F6F4EE]">
          <LoaderCircle className="animate-spin text-[#172B3A]" size={28} />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
