"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  getSellerReviews,
  type SellerRating,
  type SellerReview,
} from "@/services/review.service";

const RATING_LEVELS = [5, 4, 3, 2, 1] as const;

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={15}
          className={
            value <= rating ? "fill-[#E8B84B] text-[#E8B84B]" : "text-[#D8D6CD]"
          }
        />
      ))}
    </div>
  );
}

function RatingOverview({ rating }: { rating: SellerRating }) {
  return (
    <section className="grid gap-6 rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:grid-cols-[190px_1fr] sm:p-7">
      <div className="flex flex-col items-center justify-center border-b border-[#EAE8E0] pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-7">
        <p className="text-5xl font-bold text-[#172B3A]">
          {rating.average.toFixed(1)}
        </p>

        <div className="mt-3">
          <RatingStars rating={Math.round(rating.average)} />
        </div>

        <p className="mt-2 text-xs text-[#899198]">
          Based on {rating.totalReviews}{" "}
          {rating.totalReviews === 1 ? "review" : "reviews"}
        </p>
      </div>

      <div className="flex flex-col justify-center gap-3">
        {RATING_LEVELS.map((level) => {
          const count = rating.breakdown[level] || 0;

          const percentage =
            rating.totalReviews > 0 ? (count / rating.totalReviews) * 100 : 0;

          return (
            <div key={level} className="flex items-center gap-3">
              <div className="flex w-12 items-center gap-1 text-xs font-semibold text-[#65717A]">
                {level}
                <Star size={12} className="fill-[#E8B84B] text-[#E8B84B]" />
              </div>

              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EAE8E0]">
                <div
                  className="h-full rounded-full bg-[#E8B84B] transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="w-7 text-right text-xs text-[#899198]">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ReviewCard({ review }: { review: SellerReview }) {
  const name = review.reviewerName || "ReLoop Buyer";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <article className="rounded-2xl border border-[#E2E0D8] bg-white p-5 transition hover:border-[#D7F36B]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#172B3A] text-sm font-bold text-[#D7F36B]">
            {initials || "B"}
          </div>

          <div>
            <p className="text-sm font-bold text-[#172B3A]">{name}</p>

            <p className="mt-1 text-xs text-[#899198]">
              {formatDate(review.createdAt)}
            </p>
          </div>
        </div>

        <RatingStars rating={review.rating} />
      </div>

      {review.listingTitle && (
        <p className="mt-4 text-xs font-semibold text-[#E47B5D]">
          Product: {review.listingTitle}
        </p>
      )}

      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#65717A]">
        {review.comment}
      </p>
    </article>
  );
}

export default function SellerReviewsPage() {
  const [sellerId, setSellerId] = useState("");
  const [sellerName, setSellerName] = useState("");

  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [rating, setRating] = useState<SellerRating | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(
    async (id: string, currentPage: number, refresh = false) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getSellerReviews(id, currentPage, 10);

        setSellerName(response.data.seller.name);
        setRating(response.data.rating);
        setReviews(response.data.reviews || []);
        setTotalPages(response.data.pagination.totalPages || 1);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to load seller reviews.";

        setError(message);

        if (refresh) toast.error(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data: session, error: sessionError } =
          await authClient.getSession();

        if (sessionError || !session?.user?.id) {
          if (active) {
            setError(
              "Unable to identify your seller account. Please login again.",
            );
            setLoading(false);
          }
          return;
        }

        if (!active) return;

        const id = session.user.id;
        setSellerId(id);

        await fetchReviews(id, page);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load your reviews.",
          );
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [fetchReviews, page]);

  const handleRefresh = () => {
    if (!sellerId) return;
    void fetchReviews(sellerId, page, true);
  };

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            Customer Feedback
          </p>

          <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Reviews & Ratings
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            {sellerName
              ? `See what customers say about ${sellerName}.`
              : "Manage and review customer feedback for your store."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing || !sellerId}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {loading ? (
        <div className="space-y-5">
          <div className="h-48 animate-pulse rounded-2xl bg-[#E2E0D8]" />
          <div className="h-32 animate-pulse rounded-2xl bg-[#E2E0D8]" />
          <div className="h-32 animate-pulse rounded-2xl bg-[#E2E0D8]" />
        </div>
      ) : error ? (
        <section className="rounded-2xl border border-red-100 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 text-red-500" />

            <div>
              <h2 className="text-sm font-bold text-red-700">
                Unable to load reviews
              </h2>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => {
                  if (sellerId) {
                    void fetchReviews(sellerId, page, true);
                  } else {
                    window.location.reload();
                  }
                }}
                className="mt-3 text-sm font-bold text-red-700 underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          </div>
        </section>
      ) : rating ? (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <Star size={19} />
              </div>

              <p className="mt-4 text-3xl font-bold text-[#172B3A]">
                {rating.average.toFixed(1)}
                <span className="ml-1 text-sm font-medium text-[#899198]">
                  / 5
                </span>
              </p>

              <p className="mt-1 text-xs text-[#899198]">
                Average Seller Rating
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <MessageSquare size={19} />
              </div>

              <p className="mt-4 text-3xl font-bold text-[#172B3A]">
                {rating.totalReviews}
              </p>

              <p className="mt-1 text-xs text-[#899198]">
                Total Customer Reviews
              </p>
            </div>
          </section>

          <RatingOverview rating={rating} />

          <section className="space-y-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                Customer Reviews
              </h2>

              <p className="mt-1 text-xs text-[#899198]">
                Feedback submitted by buyers after completed orders.
              </p>
            </div>

            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D8D6CD] bg-white px-5 py-12 text-center">
                <MessageSquare size={32} className="mx-auto text-[#A0A9AE]" />

                <h3 className="mt-3 text-sm font-bold text-[#172B3A]">
                  No reviews yet
                </h3>

                <p className="mt-1 text-xs text-[#899198]">
                  Customer reviews will appear here after buyers submit
                  feedback.
                </p>
              </div>
            )}
          </section>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2E0D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-xs font-semibold text-[#65717A]">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2E0D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D8D6CD] bg-white px-5 py-12 text-center">
          <MessageSquare size={32} className="mx-auto text-[#A0A9AE]" />

          <h3 className="mt-3 text-sm font-bold text-[#172B3A]">
            No rating information
          </h3>

          <p className="mt-1 text-xs text-[#899198]">
            Your rating summary will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
