"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import {
  getPublicListingById,
  getPublicListingReviews,
  type PublicListing,
  type ListingCondition,
  type ListingReview,
  type ListingReviewsResponse,
} from "@/services/listing.service";

import { authClient } from "@/lib/auth-client";

import WishlistButton from "@/components/wishlist/wishlist-button";

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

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

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* -------------------------------------------------------
   RATING STARS
------------------------------------------------------- */

function RatingStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(rating)
              ? "fill-[#E8A23A] text-[#E8A23A]"
              : "text-[#D9D9D9]"
          }
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------
   PRODUCT REVIEWS
------------------------------------------------------- */

function ProductReviews({ listingId }: { listingId: string }) {
  const [data, setData] = useState<ListingReviewsResponse["data"] | null>(null);

  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getPublicListingReviews(listingId, page, 10);

      setData(response.data);
    } catch (error) {
      console.error("Product reviews error:", error);

      setData(null);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load product reviews.",
      );
    } finally {
      setLoading(false);
    }
  }, [listingId, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const rating = data?.rating;
  const pagination = data?.pagination;

  return (
    <section
      id="product-reviews"
      className="mt-10 rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
            Customer feedback
          </p>

          <h2 className="mt-2 font-heading text-2xl font-bold text-[#172B3A]">
            Product Reviews
          </h2>

          <p className="mt-1 text-sm text-[#899198]">
            Reviews from buyers who purchased this product.
          </p>
        </div>

        {rating && rating.totalReviews > 0 && (
          <div className="rounded-2xl bg-[#F6F4EE] px-5 py-3 text-center">
            <p className="text-3xl font-bold text-[#172B3A]">
              {rating.average.toFixed(1)}
            </p>

            <RatingStars rating={rating.average} size={14} />

            <p className="mt-1 text-xs text-[#899198]">
              {rating.totalReviews}{" "}
              {rating.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-7 space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl bg-[#F6F4EE] p-5"
            >
              <div className="h-4 w-32 rounded bg-[#E2E0D8]" />
              <div className="mt-3 h-3 w-24 rounded bg-[#E2E0D8]" />
              <div className="mt-4 h-3 w-full rounded bg-[#E2E0D8]" />
            </div>
          ))}
        </div>
      ) : !data || data.rating.totalReviews === 0 ? (
        /* Empty State */
        <div className="mt-7 rounded-2xl bg-[#F6F4EE] px-5 py-12 text-center">
          <Star size={34} className="mx-auto text-[#C4C8C8]" />

          <h3 className="mt-3 font-semibold text-[#172B3A]">No reviews yet</h3>

          <p className="mt-1 text-sm text-[#899198]">
            This product has not received any reviews yet.
          </p>
        </div>
      ) : (
        <>
          {/* Rating Breakdown */}
          <div className="mt-7 rounded-2xl bg-[#F6F4EE] p-5">
            <h3 className="mb-4 text-sm font-bold text-[#172B3A]">
              Rating Breakdown
            </h3>

            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((star) => {
                const count =
                  data.rating.breakdown[star as 1 | 2 | 3 | 4 | 5] || 0;

                const percentage =
                  data.rating.totalReviews > 0
                    ? (count / data.rating.totalReviews) * 100
                    : 0;

                return (
                  <div key={star} className="flex items-center gap-3">
                    <div className="flex w-12 shrink-0 items-center gap-1 text-sm font-medium text-[#65717A]">
                      {star}

                      <Star
                        size={13}
                        className="fill-[#E8A23A] text-[#E8A23A]"
                      />
                    </div>

                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E0D8]">
                      <div
                        className="h-full rounded-full bg-[#E8A23A] transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <span className="w-8 text-right text-xs text-[#899198]">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Individual Product Reviews */}
          <div className="mt-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                Buyer Reviews
              </h3>

              <span className="text-xs text-[#899198]">
                {pagination?.total || 0} total
              </span>
            </div>

            {data.reviews.map((review: ListingReview) => (
              <article
                key={review.id}
                className="rounded-2xl border border-[#EAE8E0] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#172B3A] text-sm font-bold text-[#D7F36B]">
                      {(review.reviewerName || "B").charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#172B3A]">
                        {review.reviewerName || "ReLoop Buyer"}
                      </p>

                      <p className="mt-0.5 text-xs text-[#899198]">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <RatingStars rating={review.rating} size={14} />

                    <span className="ml-1 text-xs font-bold text-[#172B3A]">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#65717A]">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE8E0] pt-5">
              <p className="text-xs text-[#899198]">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || loading}
                  className="flex h-10 items-center gap-1 rounded-lg border border-[#E2E0D8] px-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(pagination.totalPages, current + 1),
                    )
                  }
                  disabled={page >= pagination.totalPages || loading}
                  className="flex h-10 items-center gap-1 rounded-lg border border-[#E2E0D8] px-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* -------------------------------------------------------
   PRODUCT DETAILS CONTENT
------------------------------------------------------- */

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

  /* -------------------------------------------------------
     BUY NOW
  ------------------------------------------------------- */

  async function handleBuyNow() {
    if (!listing || buyLoading) return;

    if (
      listing.availability === "SOLD" ||
      listing.availability === "RESERVED"
    ) {
      toast.error(
        listing.availability === "SOLD"
          ? "This product has already been sold."
          : "This product is currently reserved.",
      );

      return;
    }

    try {
      setBuyLoading(true);

      const { data: session, error } = await authClient.getSession();

      if (error || !session?.user) {
        const callbackUrl = `/checkout/${listing.id}`;

        router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);

        return;
      }

      const role = session.user.role?.toUpperCase();

      if (role !== "USER" && role !== "SELLER") {
        toast.error("Only buyer and seller accounts can place orders.");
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

  /* -------------------------------------------------------
     LOADING STATE
  ------------------------------------------------------- */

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

  /* -------------------------------------------------------
     NOT FOUND
  ------------------------------------------------------- */

  if (!listing) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F6F4EE] px-4 py-16">
        <div className="max-w-md rounded-3xl border border-[#E2E0D8] bg-white p-8 text-center">
          <Package size={42} className="mx-auto text-[#E47B5D]" />

          <h1 className="mt-5 font-heading text-2xl font-bold text-[#172B3A]">
            Product not available
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#65717A]">
            This product may have been removed from the marketplace.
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

  /* -------------------------------------------------------
     PRODUCT DATA
  ------------------------------------------------------- */

  const images = listing.images?.length ? listing.images : [];

  const activeImage =
    images[selectedImage]?.displayUrl || images[selectedImage]?.url || "";

  const isSold = listing.availability === "SOLD";
  const isReserved = listing.availability === "RESERVED";

  const cannotBuy = isSold || isReserved;

  /* -------------------------------------------------------
     MAIN UI
  ------------------------------------------------------- */

  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      {/* Breadcrumb */}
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

      {/* Product Details */}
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
            {/* -------------------------------------------------------
               PRODUCT GALLERY
            ------------------------------------------------------- */}

            <div>
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E2E0D8] bg-white">
                {/* Main Image */}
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

                {/* Listing Status */}
                <span
                  className={`absolute left-4 top-4 z-10 rounded-full px-4 py-2 text-xs font-bold ${
                    isSold
                      ? "bg-red-100 text-red-700"
                      : isReserved
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#D7F36B] text-[#172B3A]"
                  }`}
                >
                  {isSold
                    ? "SOLD"
                    : isReserved
                      ? "RESERVED"
                      : "Approved Listing"}
                </span>

                {/* Wishlist Button */}
                <WishlistButton listingId={listing.id} disabled={cannotBuy} />
              </div>

              {/* Thumbnail Images */}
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

            {/* -------------------------------------------------------
               PRODUCT INFORMATION
            ------------------------------------------------------- */}

            <div className="rounded-3xl border border-[#E2E0D8] bg-white p-5 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
                {listing.categoryName}
              </p>

              <h1 className="mt-3 font-heading text-2xl font-bold leading-tight tracking-tight text-[#172B3A] sm:text-3xl lg:text-4xl">
                {listing.title}
              </h1>

              {/* Price and Condition */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold text-[#172B3A]">
                  {formatPrice(listing.price)}
                </span>

                <span className="rounded-full bg-[#D7F36B]/40 px-3 py-1.5 text-xs font-bold text-[#172B3A]">
                  {formatCondition(listing.condition)}
                </span>
              </div>

              {/* Location and Condition */}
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

              {/* Description */}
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

              {/* -------------------------------------------------------
                 BUY NOW
              ------------------------------------------------------- */}

              {cannotBuy ? (
                <div
                  className={`mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold ${
                    isSold
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <Package size={18} />

                  {isSold ? "This Product Has Been Sold" : "Currently Reserved"}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={buyLoading}
                  className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 text-sm font-bold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {buyLoading ? "Please wait..." : "Buy Now"}

                  {!buyLoading && <ArrowRight size={18} />}
                </button>
              )}

              {/* Payment Information */}
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[#65717A]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#72958B]" />
                  Secure checkout
                </div>

                <div className="flex items-center gap-2">
                  <CreditCard size={16} className="text-[#72958B]" />
                  Stripe payment
                </div>
              </div>

              {!cannotBuy && (
                <p className="mt-4 text-center text-[11px] leading-5 text-[#899198]">
                  You must sign in with a buyer account to place an order.
                </p>
              )}
            </div>
          </div>

          {/* -------------------------------------------------------
             PRODUCT REVIEWS
          ------------------------------------------------------- */}

          <ProductReviews listingId={listingId} />
        </div>
      </section>
    </main>
  );
}

/* -------------------------------------------------------
   PAGE
------------------------------------------------------- */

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
