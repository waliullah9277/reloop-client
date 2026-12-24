"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  Star,
  MessageSquare,
  UserRound,
  Package,
  CalendarDays,
  X,
  Loader2,
  ShieldAlert,
  Hash,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteAdminReview,
  getAdminReviewById,
  getAdminReviews,
  getAdminReviewsSummary,
  type AdminReview,
  type AdminReviewRatingFilter,
  type AdminReviewSummary,
  type AdminReviewsPagination,
} from "@/services/admin-reviews.service";

const ITEMS_PER_PAGE = 10;

const initialPagination: AdminReviewsPagination = {
  page: 1,
  limit: ITEMS_PER_PAGE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const initialSummary: AdminReviewSummary = {
  totalReviews: 0,
  averageRating: 0,
  ratingBreakdown: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
};

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "R"
  );
}

function RatingStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-100 text-gray-300"
          }
        />
      ))}
    </div>
  );
}

function RatingBadge({ rating }: { rating: number }) {
  const styles =
    rating >= 4
      ? "border-green-200 bg-green-50 text-green-700"
      : rating >= 3
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-red-200 bg-red-50 text-red-700";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${styles}`}
    >
      <Star size={12} className="fill-current" />
      {rating}/5
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold text-[#172B3A]">{value}</h2>

      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [pagination, setPagination] =
    useState<AdminReviewsPagination>(initialPagination);
  const [summary, setSummary] = useState<AdminReviewSummary>(initialSummary);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState<AdminReviewRatingFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedReview, setSelectedReview] = useState<AdminReview | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const loadReviews = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await getAdminReviews({
          page,
          limit: ITEMS_PER_PAGE,
          search: search.trim(),
          rating,
        });

        setReviews(result.reviews);
        setPagination(result.pagination);
      } catch (error) {
        console.error("Failed to load admin reviews:", error);

        toast.error(
          error instanceof Error ? error.message : "Failed to load reviews",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, rating],
  );

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);

    try {
      const result = await getAdminReviewsSummary();
      setSummary(result);
    } catch (error) {
      console.error("Failed to load review summary:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load review summary",
      );
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadReviews();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadReviews]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleRatingChange = (value: AdminReviewRatingFilter) => {
    setRating(value);
    setPage(1);
  };

  const openDetails = async (review: AdminReview) => {
    setSelectedReview(review);
    setDetailsOpen(true);
    setDetailsLoading(true);

    try {
      const result = await getAdminReviewById(review.id);
      setSelectedReview(result);
    } catch (error) {
      console.error("Failed to load review details:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load review details",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    if (detailsLoading) return;

    setDetailsOpen(false);
    setSelectedReview(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const review = deleteTarget;

    setActionId(review.id);

    try {
      await deleteAdminReview(review.id);

      toast.success("Review deleted successfully", {
        description: "The review has been removed from the platform.",
      });

      setDeleteTarget(null);

      if (selectedReview?.id === review.id) {
        setDetailsOpen(false);
        setSelectedReview(null);
      }

      await Promise.all([loadReviews(true), loadSummary()]);
    } catch (error) {
      console.error("Failed to delete review:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to delete review",
      );
    } finally {
      setActionId(null);
    }
  };

  const refreshAll = async () => {
    await Promise.all([loadReviews(true), loadSummary()]);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-semibold text-[#E47B5D]">
            ADMIN / MODERATION
          </p>

          <h1 className="text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Review Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor customer feedback and manage marketplace reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={refreshing || loading || summaryLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing || summaryLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Reviews"
          value={summaryLoading ? "—" : summary.totalReviews}
          description="All customer reviews"
          icon={MessageSquare}
        />

        <StatCard
          title="Average Rating"
          value={
            summaryLoading ? "—" : `${summary.averageRating.toFixed(1)} / 5`
          }
          description="Overall marketplace rating"
          icon={Star}
        />

        <StatCard
          title="5-Star Reviews"
          value={summaryLoading ? "—" : summary.ratingBreakdown[5]}
          description="Highest-rated feedback"
          icon={Star}
        />

        <StatCard
          title="1-Star Reviews"
          value={summaryLoading ? "—" : summary.ratingBreakdown[1]}
          description="Lowest-rated feedback"
          icon={ShieldAlert}
        />
      </section>

      {/* Rating Breakdown */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#172B3A]">Rating Breakdown</h2>
          <p className="mt-1 text-xs text-gray-500">
            Distribution of customer ratings across the platform.
          </p>
        </div>

        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map((value) => {
            const count =
              summary.ratingBreakdown[
                value as keyof AdminReviewSummary["ratingBreakdown"]
              ];

            const percentage =
              summary.totalReviews > 0
                ? (count / summary.totalReviews) * 100
                : 0;

            return (
              <div
                key={value}
                className="grid grid-cols-[55px_1fr_45px] items-center gap-3"
              >
                <div className="flex items-center gap-1 text-sm font-semibold text-[#172B3A]">
                  {value}
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#D7F36B] transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="text-right text-xs font-medium text-gray-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Review List */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#172B3A]">
              Customer Reviews
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Search, inspect, and moderate submitted reviews.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search reviewer, product, comment or order ID..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
              />
            </div>

            <select
              value={rating}
              onChange={(event) =>
                handleRatingChange(
                  event.target.value as AdminReviewRatingFilter,
                )
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-[#172B3A] outline-none focus:border-[#172B3A]"
            >
              <option value="ALL">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F9F8F4]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4">Reviewer</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Rating</th>
                <th className="px-6 py-4">Comment</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-[#172B3A]"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading reviews...
                    </p>
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <MessageSquare
                      size={34}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 font-semibold text-[#172B3A]">
                      No reviews found
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or rating filter.
                    </p>
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review.id} className="transition hover:bg-[#FCFBF8]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F3E5] text-xs font-bold text-[#172B3A]">
                          {getInitials(review.reviewerName)}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[160px] truncate text-sm font-semibold text-[#172B3A]">
                            {review.reviewerName}
                          </p>

                          <p className="mt-1 max-w-[160px] truncate text-xs text-gray-400">
                            ID: {review.reviewerId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="max-w-[180px] truncate text-sm font-medium text-[#172B3A]">
                        {review.listingTitle}
                      </p>
                      <p className="mt-1 max-w-[180px] truncate text-xs text-gray-400">
                        Order: {review.orderId}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <RatingBadge rating={review.rating} />
                    </td>

                    <td className="px-6 py-4">
                      <p className="max-w-[220px] text-sm text-gray-600 line-clamp-2">
                        {review.comment}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {formatDate(review.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(review)}
                          aria-label="View review"
                          title="View details"
                          className="rounded-lg border border-gray-200 p-2 text-[#172B3A] transition hover:bg-[#F6F4EE]"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(review)}
                          disabled={actionId === review.id}
                          aria-label="Delete review"
                          title="Delete review"
                          className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-semibold text-[#172B3A]">
              {pagination.total === 0
                ? 0
                : (pagination.page - 1) * pagination.limit + 1}
              {" - "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#172B3A]">
              {pagination.total}
            </span>{" "}
            reviews
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-xs font-semibold text-gray-500">
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Review Details Modal */}
      {detailsOpen && selectedReview && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E47B5D]">
                  Review Details
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#172B3A]">
                  Customer Feedback
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={detailsLoading}
                aria-label="Close review details"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {detailsLoading ? (
                <div className="py-10 text-center">
                  <Loader2
                    size={28}
                    className="mx-auto animate-spin text-[#172B3A]"
                  />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading review details...
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-4 rounded-xl bg-[#F6F4EE] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D7F36B] font-bold text-[#172B3A]">
                        {getInitials(selectedReview.reviewerName)}
                      </div>

                      <div>
                        <p className="font-semibold text-[#172B3A]">
                          {selectedReview.reviewerName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Reviewer ID: {selectedReview.reviewerId}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <RatingStars rating={selectedReview.rating} size={18} />
                      <p className="text-xs font-semibold text-gray-500">
                        {selectedReview.rating} out of 5 stars
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Customer Comment
                    </p>

                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                      <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                        {selectedReview.comment}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <Package size={16} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Product
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-[#172B3A]">
                        {selectedReview.listingTitle}
                      </p>

                      <p className="mt-1 break-all text-xs text-gray-400">
                        Listing ID: {selectedReview.listingId}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <CalendarDays size={16} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Submitted
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-[#172B3A]">
                        {formatDate(selectedReview.createdAt)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <Hash size={16} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Order ID
                        </span>
                      </div>

                      <p className="break-all text-sm font-semibold text-[#172B3A]">
                        {selectedReview.orderId}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <UserRound size={16} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Seller ID
                        </span>
                      </div>

                      <p className="break-all text-sm font-semibold text-[#172B3A]">
                        {selectedReview.sellerId}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedReview)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Delete Review
                    </button>

                    <button
                      type="button"
                      onClick={closeDetails}
                      className="rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#264456]"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !actionId) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                <ShieldAlert size={24} />
              </div>

              <h2 className="text-xl font-bold text-[#172B3A]">
                Delete this review?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                This will permanently remove the review submitted by{" "}
                <span className="font-semibold text-[#172B3A]">
                  {deleteTarget.reviewerName}
                </span>
                . This action cannot be undone.
              </p>

              <div className="mt-5 rounded-xl bg-[#F6F4EE] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-[#172B3A]">
                    {deleteTarget.listingTitle}
                  </p>
                  <RatingBadge rating={deleteTarget.rating} />
                </div>

                <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                  {deleteTarget.comment}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={Boolean(actionId)}
                className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={Boolean(actionId)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionId === deleteTarget.id ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
