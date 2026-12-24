"use client";

import { Suspense, FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  LoaderCircle,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  getPublicListingById,
  type PublicListing,
} from "@/services/listing.service";
import {
  createStripeCheckoutSession,
  prepareCheckoutForListing,
  type DeliveryInfo,
} from "@/services/order.service";

const INITIAL_FORM: DeliveryInfo = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  note: "",
};

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function CheckoutContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const listingId = params.id;

  const [listing, setListing] = useState<PublicListing | null>(null);
  const [form, setForm] = useState<DeliveryInfo>(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  const fetchListing = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getPublicListingById(listingId);

      setListing(response.data);
    } catch (error) {
      console.error("Checkout product error:", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to load this product.",
      );

      setListing(null);
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    let active = true;
    let currentRole = "";

    async function prepareAndLoadProduct() {
      try {
        setLoading(true);
        setCheckoutMessage("");

        const prepareResponse = await prepareCheckoutForListing(listingId);

        if (!active) return;

        if (prepareResponse.data.status === "PAID") {
          toast.success("Your previous payment was successful.");

          router.replace(
            currentRole === "SELLER"
              ? "/dashboard/seller"
              : "/dashboard/buyer/orders",
          );

          return;
        }

        if (prepareResponse.data.status === "PROCESSING") {
          setCheckoutMessage(
            "Your previous payment is still being confirmed by Stripe. Please do not start another payment. Check your order history again shortly.",
          );

          setListing(null);
          setLoading(false);
          setAuthChecking(false);

          return;
        }

        await fetchListing();

        if (active) {
          setAuthChecking(false);
        }
      } catch (error) {
        console.error("Checkout preparation error:", error);

        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to verify checkout availability.",
          );

          setLoading(false);
          setAuthChecking(false);
        }
      }
    }

    async function checkBuyerSession() {
      try {
        const { data, error } = await authClient.getSession();

        if (!active) return;

        if (error || !data?.user) {
          router.replace(
            `/login?callbackUrl=${encodeURIComponent(
              `/checkout/${listingId}`,
            )}`,
          );

          return;
        }

        currentRole = data.user.role?.toUpperCase() || "";

        // The assignment allows both buyers and approved sellers to buy.
        if (currentRole !== "USER" && currentRole !== "SELLER") {
          toast.error("Only buyer and seller accounts can place orders.");
          router.replace("/products");
          return;
        }

        await prepareAndLoadProduct();
      } catch (error) {
        console.error("Buyer authentication error:", error);

        if (active) {
          router.replace(
            `/login?callbackUrl=${encodeURIComponent(
              `/checkout/${listingId}`,
            )}`,
          );
        }
      }
    }

    // When the browser restores this page from its back-forward cache after
    // returning from Stripe, close the previous unpaid session as well.
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted && currentRole) {
        void prepareAndLoadProduct();
      }
    }

    window.addEventListener("pageshow", handlePageShow);

    void checkBuyerSession();

    return () => {
      active = false;
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [fetchListing, listingId, router]);

  function updateField<K extends keyof DeliveryInfo>(
    field: K,
    value: DeliveryInfo[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!listing || submitting) return;

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim()
    ) {
      toast.error("Please complete all required delivery fields.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await createStripeCheckoutSession({
        listingId: listing.id,
        deliveryInfo: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode?.trim(),
          note: form.note?.trim(),
        },
      });

      const checkoutUrl = response?.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned by the server.");
      }

      // Redirect buyer to Stripe-hosted Checkout.
      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error("Stripe checkout error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start Stripe checkout. Please try again.",
      );

      setSubmitting(false);
    }
  }

  if (loading || authChecking) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F6F4EE]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#65717A]">
          <LoaderCircle className="animate-spin" size={20} />
          Preparing your checkout...
        </div>
      </main>
    );
  }

  if (!listing) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F6F4EE] px-4">
        <div className="rounded-3xl border border-[#E2E0D8] bg-white p-8 text-center">
          <Package size={40} className="mx-auto text-[#E47B5D]" />

          <h1 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
            Product unavailable
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            {checkoutMessage ||
              "This product is no longer available for checkout. It may have been purchased or is temporarily reserved by another buyer."}
          </p>

          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white"
          >
            Explore products
          </Link>
        </div>
      </main>
    );
  }

  const productImage =
    listing.images?.[0]?.displayUrl || listing.images?.[0]?.url || "";

  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      <section className="border-b border-[#172B3A]/10 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            href={`/products/${listing.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#65717A] hover:text-[#E47B5D]"
          >
            <ArrowLeft size={16} />
            Back to product
          </Link>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            ReLoop Checkout
          </p>

          <h1 className="mt-2 font-heading text-3xl font-bold text-[#172B3A] sm:text-4xl">
            Complete your order.
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            Add your delivery details and continue to secure Stripe checkout.
          </p>
        </div>
      </section>

      <section className="px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-start gap-7 lg:grid-cols-[1fr_390px]">
          {/* Delivery Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-8"
          >
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <MapPin size={21} />
              </div>

              <div>
                <h2 className="font-heading text-xl font-bold text-[#172B3A]">
                  Delivery Information
                </h2>

                <p className="mt-1 text-xs text-[#899198]">
                  Where should we deliver your order?
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Full Name *
                </label>

                <input
                  id="fullName"
                  required
                  maxLength={100}
                  value={form.fullName}
                  onChange={(event) =>
                    updateField("fullName", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Phone Number *
                </label>

                <input
                  id="phone"
                  required
                  maxLength={20}
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D]"
                />
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  City *
                </label>

                <input
                  id="city"
                  required
                  maxLength={100}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  placeholder="e.g. Dhaka"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Full Delivery Address *
                </label>

                <textarea
                  id="address"
                  required
                  rows={3}
                  maxLength={500}
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="House, road, area and other address details"
                  className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="postalCode"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Postal Code
                </label>

                <input
                  id="postalCode"
                  maxLength={20}
                  value={form.postalCode}
                  onChange={(event) =>
                    updateField("postalCode", event.target.value)
                  }
                  placeholder="e.g. 1207"
                  className="h-12 w-full rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="note"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Delivery Note (Optional)
                </label>

                <textarea
                  id="note"
                  rows={2}
                  maxLength={500}
                  value={form.note}
                  onChange={(event) => updateField("note", event.target.value)}
                  placeholder="Any special instructions for delivery?"
                  className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#172B3A] outline-none focus:border-[#E47B5D]"
                />
              </div>
            </div>

            {/* Stripe Payment Method */}
            <div className="mt-9 border-t border-[#EAE8E0] pt-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                  <CreditCard size={21} />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-bold text-[#172B3A]">
                    Payment Method
                  </h2>

                  <p className="mt-1 text-xs text-[#899198]">
                    Secure online payment
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#635BFF] bg-[#635BFF]/5 p-4">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                  <CreditCard size={21} />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-bold text-[#172B3A]">
                    Pay securely with Stripe
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#65717A]">
                    Continue to Stripe&apos;s secure hosted checkout page to
                    complete your payment. Your card details are handled by
                    Stripe.
                  </p>
                </div>

                <ShieldCheck size={20} className="shrink-0 text-[#635BFF]" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                <>
                  Continue to Payment
                  <CreditCard size={18} />
                </>
              )}
            </button>

            <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] text-[#899198]">
              <ShieldCheck size={14} />
              Secure payment processing powered by Stripe.
            </p>
          </form>

          {/* Order Summary */}
          <aside className="rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-heading text-xl font-bold text-[#172B3A]">
              Order Summary
            </h2>

            <div className="mt-6 flex gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F6F4EE]">
                {productImage ? (
                  <Image
                    src={productImage}
                    alt={listing.title}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ShoppingBag className="text-[#A0A9AE]" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold text-[#172B3A]">
                  {listing.title}
                </p>

                <p className="mt-1 text-xs text-[#899198]">
                  {listing.categoryName}
                </p>

                <p className="mt-2 text-sm font-bold text-[#172B3A]">
                  {formatPrice(listing.price)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-[#EAE8E0] pt-5 text-sm">
              <div className="flex justify-between text-[#65717A]">
                <span>Product price</span>
                <span>{formatPrice(listing.price)}</span>
              </div>

              <div className="flex justify-between text-[#65717A]">
                <span>Quantity</span>
                <span>1</span>
              </div>

              <div className="flex justify-between text-[#65717A]">
                <span>Delivery fee</span>
                <span className="font-semibold text-[#172B3A]">
                  Confirm later
                </span>
              </div>

              <div className="border-t border-[#EAE8E0] pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172B3A]">Total</span>

                  <span className="text-xl font-bold text-[#172B3A]">
                    {formatPrice(listing.price)}
                  </span>
                </div>

                <p className="mt-2 text-[11px] leading-5 text-[#899198]">
                  Delivery fee, if applicable, will be confirmed separately.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#172B3A]">
                <Package size={16} />
                One-time purchase
              </div>

              <p className="mt-2 text-xs leading-5 text-[#65717A]">
                This pre-loved item is temporarily held while a buyer completes
                Stripe Checkout. An order is created only after payment
                succeeds.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[65vh] items-center justify-center bg-[#F6F4EE] px-4">
          <div className="flex items-center gap-3 text-sm font-medium text-[#65717A]">
            <LoaderCircle className="animate-spin" size={20} />
            Preparing your checkout...
          </div>
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
