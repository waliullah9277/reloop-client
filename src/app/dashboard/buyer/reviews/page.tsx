"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LoaderCircle,
  MessageSquareText,
  RefreshCw,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { getMyReviews, type Review } from "@/services/order.service";

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getMyReviews(1, 50);
      setReviews(response.data.reviews || []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load your reviews.";

      setError(message);

      if (refresh) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            Your Feedback
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            My Reviews
          </h1>
          <p className="mt-2 text-sm text-[#65717A]">
            See the feedback you have shared with the ReLoop community.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReviews(true)}
          disabled={loading || refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
            <MessageSquareText size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : reviews.length}
          </p>
          <p className="mt-1 text-xs text-[#899198]">Reviews Submitted</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Star size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading || reviews.length === 0
              ? "—"
              : (
                  reviews.reduce((sum, review) => sum + review.rating, 0) /
                  reviews.length
                ).toFixed(1)}
          </p>
          <p className="mt-1 text-xs text-[#899198]">Average Rating Given</p>
        </div>
      </section>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E2E0D8] bg-white">
          <div className="flex items-center gap-3 text-sm text-[#65717A]">
            <LoaderCircle size={20} className="animate-spin" />
            Loading your reviews...
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void fetchReviews()}
            className="mt-4 rounded-xl bg-[#172B3A] px-5 py-2.5 text-xs font-bold text-white"
          >
            Try Again
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E0D8] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D7F36B]/40 text-[#172B3A]">
            <Star size={25} />
          </div>
          <h2 className="mt-4 font-heading text-lg font-bold text-[#172B3A]">
            No reviews yet
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#65717A]">
            After receiving an order, you can share your experience and help
            other people in the ReLoop community.
          </p>
          <Link
            href="/dashboard/buyer/orders"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#263F50]"
          >
            View My Orders
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <section className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <h2 className="font-heading text-base font-bold text-[#172B3A]">
                    {review.listingTitle || "ReLoop Product"}
                  </h2>
                  <p className="mt-1 text-xs text-[#899198]">
                    Reviewed on {formatDate(review.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={17}
                      fill={index < review.rating ? "currentColor" : "none"}
                    />
                  ))}
                  <span className="ml-1 text-xs font-bold text-[#172B3A]">
                    {review.rating}/5
                  </span>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#65717A]">
                {review.comment}
              </p>

              <div className="mt-4 border-t border-[#EAE8E0] pt-4">
                <p className="text-xs text-[#899198]">
                  Order ID:{" "}
                  <span className="font-semibold text-[#65717A]">
                    {review.orderId}
                  </span>
                </p>
                <Link
                  href={`/dashboard/buyer/orders/${review.orderId}`}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#172B3A] hover:text-[#E47B5D]"
                >
                  View Order
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
