"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, LoaderCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

import { cancelStripeCheckoutSession } from "@/services/order.service";

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId");
  const legacyOrderId = searchParams.get("orderId");

  const [cancelling, setCancelling] = useState(
    Boolean(paymentId || legacyOrderId),
  );
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  useEffect(() => {
    if (!paymentId && !legacyOrderId) {
      setCancelling(false);
      return;
    }

    let active = true;

    async function cancelCheckout() {
      try {
        setCancelling(true);

        const response = await cancelStripeCheckoutSession({
          paymentId: paymentId || undefined,
          orderId: legacyOrderId || undefined,
        });

        if (!active) return;

        if (response.data.paymentStatus === "PAID") {
          setPaymentCompleted(true);
          toast.success("Payment was confirmed. Your order has been placed.");
        } else {
          toast.success("Checkout cancelled. No order was placed.");
        }
      } catch (error) {
        console.error("Checkout cancellation error:", error);

        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to close the checkout session. It will expire automatically.",
          );
        }
      } finally {
        if (active) setCancelling(false);
      }
    }

    void cancelCheckout();

    return () => {
      active = false;
    };
  }, [paymentId, legacyOrderId]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F6F4EE] px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-[#E2E0D8] bg-white p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          {cancelling ? (
            <LoaderCircle size={32} className="animate-spin" />
          ) : (
            <XCircle size={34} />
          )}
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
          {paymentCompleted ? "Payment Confirmed" : "Checkout Cancelled"}
        </p>

        <h1 className="mt-2 font-heading text-3xl font-bold text-[#172B3A]">
          {cancelling
            ? "Closing your checkout..."
            : paymentCompleted
              ? "Your order has been placed."
              : "Payment was not completed."}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#65717A]">
          {cancelling
            ? "We are closing the Stripe checkout session. No order is created unless the payment is successful."
            : paymentCompleted
              ? "Stripe confirmed your payment, so your order is now available in My Orders."
              : "You cancelled the Stripe checkout or did not complete the payment. No order has been placed."}
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href={paymentCompleted ? "/dashboard/buyer/orders" : "/products"}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#263F50]"
          >
            <CreditCard size={17} />
            {paymentCompleted ? "View My Orders" : "Try Another Product"}
          </Link>

          <Link
            href="/dashboard/buyer/orders"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] px-5 py-3.5 text-sm font-bold text-[#172B3A] transition hover:bg-[#F6F4EE]"
          >
            <ArrowLeft size={17} />
            My Orders
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F6F4EE]" />
      }
    >
      <PaymentCancelledContent />
    </Suspense>
  );
}
