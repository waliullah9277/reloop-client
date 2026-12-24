"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import {
  getPublicListingById,
  type PublicListing,
  type ListingCondition,
} from "@/services/listing.service";
import { authClient } from "@/lib/auth-client";
import SellerReviews from "@/components/reviews/seller-reviews";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatCondition(condition: ListingCondition) {
  const labels: Record<ListingCondition, string> = {
    NEW: "Brand New",
    LIKE_NEW: "Like New",
    GOOD: "Good",
    FAIR: "Fair",
  };

  return labels[condition] || condition;
}

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const listingId = params.id;

  const [listing, setListing] = useState<PublicListing | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [buyLoading, setBuyLoading] = useState(false);

  const fetchListing = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getPublicListingById(listingId);

      setListing(response.data);
      setSelectedImage(0);
    } catch (error) {
      console.error("Product details error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load product details.",
      );

      setListing(null);
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    fetchListing();
  }, [fetchListing]);

  async function handleBuyNow() {
    if (!listing || buyLoading) return;

    try {
      setBuyLoading(true);

      const { data: session, error } = await authClient.getSession();

      if (error || !session?.user) {
        const callbackUrl = `/checkout/${listing.id}`;

        router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
        return;
      }

      const role = session.user.role?.toUpperCase();

      if (role !== "USER") {
        toast.error("Only buyer accounts can place orders.");
        return;
      }

      router.push(`/checkout/${listing.id}`);
    } catch (error) {
      console.error("Buy now error:", error);

      toast.error("Please login to continue.");

      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/checkout/${listing.id}`)}`,
      );
    } finally {
      setBuyLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F6F4EE] px-4 py-12">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-8 h-5 w-36 rounded bg-[#E2E0D8]" />

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-square rounded-3xl bg-[#E2E0D8]" />

            <div className="space-y-5 py-5">
              <div className="h-5 w-28 rounded bg-[#E2E0D8]" />
              <div className="h-10 w-3/4 rounded bg-[#E2E0D8]" />
              <div className="h-8 w-1/3 rounded bg-[#E2E0D8]" />
              <div className="h-28 rounded bg-[#E2E0D8]" />
              <div className="h-14 rounded-xl bg-[#E2E0D8]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!listing) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F6F4EE] px-4 py-16">
        <div className="max-w-md rounded-3xl border border-[#E2E0D8] bg-white p-8 text-center">
          <Package size={42} className="mx-auto text-[#E47B5D]" />

          <h1 className="mt-5 font-heading text-2xl font-bold text-[#172B3A]">
            Product not available
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#65717A]">
            This product may have been sold, reserved, or removed from the
            marketplace.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#263F50]"
          >
            <ArrowLeft size={16} />
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  const images = listing.images?.length ? listing.images : [];

  const activeImage =
    images[selectedImage]?.displayUrl || images[selectedImage]?.url || "";

  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      <section className="border-b border-[#172B3A]/10 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center gap-2 text-sm text-[#849098]">
          <Link href="/" className="hover:text-[#E47B5D]">
            Home
          </Link>

          <span>/</span>

          <Link href="/products" className="hover:text-[#E47B5D]">
            Products
          </Link>

          <span>/</span>

          <span className="max-w-[180px] truncate font-semibold text-[#172B3A]">
            {listing.title}
          </span>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/products"
            className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#65717A] transition hover:text-[#E47B5D]"
          >
            <ArrowLeft size={16} />
            Back to marketplace
          </Link>

          <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            {/* Product Gallery */}
            <div>
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E2E0D8] bg-white">
                {activeImage ? (
                  <Image
                    src={activeImage}
                    alt={listing.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-3"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ShoppingBag size={64} className="text-[#A0A9AE]" />
                  </div>
                )}

                <span className="absolute left-4 top-4 rounded-full bg-[#D7F36B] px-4 py-2 text-xs font-bold text-[#172B3A]">
                  Approved Listing
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {images.map((image, index) => {
                    const src = image.displayUrl || image.url;

                    return (
                      <button
                        key={`${image.id}-${index}`}
                        type="button"
                        onClick={() => setSelectedImage(index)}
                        className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white ${
                          selectedImage === index
                            ? "border-[#E47B5D]"
                            : "border-transparent"
                        }`}
                      >
                        <Image
                          src={src}
                          alt={`${listing.title} image ${index + 1}`}
                          fill
                          unoptimized
                          sizes="120px"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Product Information */}
            <div className="rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
                {listing.categoryName}
              </p>

              <h1 className="mt-3 font-heading text-2xl font-bold leading-tight tracking-tight text-[#172B3A] sm:text-3xl lg:text-4xl">
                {listing.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold text-[#172B3A]">
                  {formatPrice(listing.price)}
                </span>

                <span className="rounded-full bg-[#D7F36B]/40 px-3 py-1.5 text-xs font-bold text-[#172B3A]">
                  {formatCondition(listing.condition)}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F6F4EE] p-4">
                  <MapPin size={18} className="text-[#E47B5D]" />

                  <p className="mt-2 text-[11px] text-[#899198]">Location</p>

                  <p className="mt-1 truncate text-sm font-semibold text-[#172B3A]">
                    {listing.location || "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F6F4EE] p-4">
                  <Package size={18} className="text-[#E47B5D]" />

                  <p className="mt-2 text-[11px] text-[#899198]">Condition</p>

                  <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                    {formatCondition(listing.condition)}
                  </p>
                </div>
              </div>

              <div className="mt-7 border-t border-[#EAE8E0] pt-6">
                <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                  Product Description
                </h2>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#65717A]">
                  {listing.description}
                </p>
              </div>

              {/* Seller */}
              <div className="mt-7 rounded-2xl border border-[#EAE8E0] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#172B3A] text-[#D7F36B]">
                    <Store size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-[#899198]">Sold by</p>

                    <p className="truncate text-sm font-bold text-[#172B3A]">
                      {listing.seller?.businessName ||
                        listing.seller?.name ||
                        "ReLoop Seller"}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                </div>
              </div>

              {/* Buy Now */}
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={buyLoading}
                className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 text-sm font-bold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {buyLoading ? "Please wait..." : "Buy Now"}

                {!buyLoading && <ArrowRight size={18} />}
              </button>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[#65717A]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#72958B]" />
                  Secure checkout
                </div>

                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-[#72958B]" />
                  Cash on delivery
                </div>
              </div>

              <p className="mt-4 text-center text-[11px] leading-5 text-[#899198]">
                You must sign in with a buyer account to place an order.
              </p>
            </div>
          </div>

          {/* Seller Reviews */}
          {listing.seller?.id && (
            <div className="mt-10 rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-8">
              <SellerReviews sellerId={listing.seller.id} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-[#F6F4EE] px-4 py-16">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="aspect-square rounded-3xl bg-[#E2E0D8]" />

              <div className="space-y-5">
                <div className="h-8 w-3/4 rounded bg-[#E2E0D8]" />
                <div className="h-6 w-1/3 rounded bg-[#E2E0D8]" />
                <div className="h-32 rounded bg-[#E2E0D8]" />
              </div>
            </div>
          </div>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
