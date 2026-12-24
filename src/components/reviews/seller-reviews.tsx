"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Star,
} from "lucide-react";

import {
  getSellerReviews,
  type SellerRating,
  type SellerReview,
} from "@/services/review.service";

interface SellerReviewsProps {
  sellerId: string;
}

const RATING_LEVELS = [5, 4, 3, 2, 1] as const;

function formatReviewDate(date: string) {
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

function RatingStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-[#E8B84B] text-[#E8B84B]"
              : "fill-[#EAE8E0] text-[#EAE8E0]"
          }
        />
      ))}
    </div>
  );
}

function RatingSummary({ rating }: { rating: SellerRating }) {
  return (
    <div className="grid gap-6 rounded-2xl border border-[#EAE8E0] bg-[#F6F4EE] p-5 sm:grid-cols-[180px_1fr] sm:p-6">
      <div className="flex flex-col items-center justify-center border-b border-[#E2E0D8] pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
        <p className="font-heading text-5xl font-bold text-[#172B3A]">
          {rating.average.toFixed(1)}
        </p>

        <div className="mt-3">
          <RatingStars rating={Math.round(rating.average)} size={19} />
        </div>

        <p className="mt-2 text-xs text-[#899198]">
          {rating.totalReviews}{" "}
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
              <div className="flex w-12 shrink-0 items-center gap-1 text-xs font-semibold text-[#65717A]">
                {level}
                <Star size={12} className="fill-[#E8B84B] text-[#E8B84B]" />
              </div>

              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E2E0D8]">
                <div
                  className="h-full rounded-full bg-[#E8B84B] transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="w-7 text-right text-xs font-medium text-[#899198]">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: SellerReview }) {
  const reviewerName = review.reviewerName || "ReLoop Buyer";

  const initials = reviewerName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <article className="rounded-2xl border border-[#EAE8E0] bg-white p-5 transition hover:border-[#D7F36B]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#172B3A] text-sm font-bold text-[#D7F36B]">
            {initials || "B"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#172B3A]">
              {reviewerName}
            </p>

            <p className="mt-0.5 text-xs text-[#899198]">
              {formatReviewDate(review.createdAt)}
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

export default function SellerReviews({ sellerId }: SellerReviewsProps) {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [rating, setRating] = useState<SellerRating | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
    if (!sellerId) {
      setLoading(false);
      setError("Seller information is unavailable.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getSellerReviews(sellerId, page, 5);

      setReviews(response.data.reviews || []);
      setRating(response.data.rating);
      setTotalPages(response.data.pagination.totalPages || 1);
    } catch (err) {
      console.error("Seller reviews error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load seller reviews.",
      );
    } finally {
      setLoading(false);
    }
  }, [sellerId, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  function handlePrevious() {
    setPage((current) => Math.max(1, current - 1));
  }

  function handleNext() {
    setPage((current) => Math.min(totalPages, current + 1));
  }

  if (loading && !rating) {
    return (
      <section className="mt-10">
        <div className="mb-5 h-7 w-48 animate-pulse rounded bg-[#E2E0D8]" />

        <div className="h-44 animate-pulse rounded-2xl bg-[#E2E0D8]" />

        <div className="mt-5 space-y-4">
          <div className="h-32 animate-pulse rounded-2xl bg-[#E2E0D8]" />
          <div className="h-32 animate-pulse rounded-2xl bg-[#E2E0D8]" />
        </div>
      </section>
    );
  }

  return (
    <section className="mt-10 border-t border-[#EAE8E0] pt-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
          <MessageSquare size={19} />
        </div>

        <div>
          <h2 className="font-heading text-xl font-bold text-[#172B3A]">
            Seller Ratings & Reviews
          </h2>

          <p className="mt-1 text-xs text-[#899198]">
            Feedback from customers who purchased from this seller.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-500" />

            <div>
              <p className="text-sm font-semibold text-red-700">
                Could not load seller reviews
              </p>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={fetchReviews}
                className="mt-3 text-sm font-bold text-red-700 underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : rating ? (
        <>
          <RatingSummary rating={rating} />

          <div className="mt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-heading text-base font-bold text-[#172B3A]">
                Customer Reviews
              </h3>

              <span className="text-xs text-[#899198]">
                {rating.totalReviews} total
              </span>
            </div>

            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D8D6CD] bg-white px-5 py-10 text-center">
                <MessageSquare size={30} className="mx-auto text-[#A0A9AE]" />

                <p className="mt-3 text-sm font-semibold text-[#172B3A]">
                  No reviews yet
                </p>

                <p className="mt-1 text-xs text-[#899198]">
                  Customer feedback will appear here after purchases.
                </p>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={page <= 1 || loading}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2E0D8] px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-xs font-semibold text-[#65717A]">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={handleNext}
                disabled={page >= totalPages || loading}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2E0D8] px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D8D6CD] bg-white px-5 py-10 text-center">
          <MessageSquare size={30} className="mx-auto text-[#A0A9AE]" />

          <p className="mt-3 text-sm font-semibold text-[#172B3A]">
            No rating information available
          </p>
        </div>
      )}
    </section>
  );
}
