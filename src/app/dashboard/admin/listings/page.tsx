"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  Package,
  MapPin,
  UserRound,
  CalendarDays,
  Tag,
  X,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminListings,
  getAdminListingById,
  updateAdminListingStatus,
  removeAdminListing,
  type AdminListing,
  type AdminListingFilter,
  type AdminListingsPagination,
} from "@/services/admin-listings.service";

const ITEMS_PER_PAGE = 10;

const initialPagination: AdminListingsPagination = {
  page: 1,
  limit: ITEMS_PER_PAGE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-green-50 text-green-700 border-green-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  SOLD: "bg-blue-50 text-blue-700 border-blue-200",
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SOLD: "Sold",
};

const conditionLabels: Record<string, string> = {
  NEW: "New",
  LIKE_NEW: "Like New",
  GOOD: "Good",
  FAIR: "Fair",
};

function formatPrice(price: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price || 0);
}

function formatDate(date: string | null) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {statusLabels[status] || status}
    </span>
  );
}

function RemovedBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
      Removed
    </span>
  );
}

function ListingImage({
  src,
  alt,
  className = "",
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F6F4EE] text-gray-400 ${className}`}
      >
        <ImageIcon size={24} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [pagination, setPagination] =
    useState<AdminListingsPagination>(initialPagination);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AdminListingFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedListing, setSelectedListing] = useState<AdminListing | null>(
    null,
  );

  const [approveTarget, setApproveTarget] = useState<AdminListing | null>(null);

  const [rejectTarget, setRejectTarget] = useState<AdminListing | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [removeTarget, setRemoveTarget] = useState<AdminListing | null>(null);
  const [removalReason, setRemovalReason] = useState("");

  const loadListings = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await getAdminListings({
          page,
          limit: ITEMS_PER_PAGE,
          search: search.trim(),
          status,
        });

        setListings(result.listings);
        setPagination(result.pagination);
      } catch (error) {
        console.error("Failed to load admin listings:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load product listings",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadListings();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadListings]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: AdminListingFilter) => {
    setStatus(value);
    setPage(1);
  };

  const openDetails = async (listing: AdminListing) => {
    setDetailsOpen(true);
    setSelectedListing(listing);
    setDetailsLoading(true);

    try {
      const result = await getAdminListingById(listing.id);
      setSelectedListing(result);
    } catch (error) {
      console.error("Failed to load listing details:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load listing details",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setSelectedListing(null);
  };

  // Open approval confirmation modal
  const openApproveModal = (listing: AdminListing) => {
    setApproveTarget(listing);
  };

  const closeApproveModal = () => {
    if (actionId) return;
    setApproveTarget(null);
  };

  // Confirm product approval
  const handleApprove = async () => {
    if (!approveTarget) return;

    const listing = approveTarget;

    setActionId(listing.id);

    try {
      await updateAdminListingStatus(listing.id, "APPROVED");

      toast.success("Product approved successfully", {
        description: `${listing.title} is now approved.`,
      });

      setApproveTarget(null);

      if (selectedListing?.id === listing.id) {
        closeDetails();
      }

      await loadListings(true);
    } catch (error) {
      console.error("Failed to approve listing:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to approve product",
      );
    } finally {
      setActionId(null);
    }
  };

  const openRejectModal = (listing: AdminListing) => {
    setRejectTarget(listing);
    setRejectionReason("");
  };

  const closeRejectModal = () => {
    if (actionId) return;

    setRejectTarget(null);
    setRejectionReason("");
  };

  const handleReject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!rejectTarget) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      toast.error("Please provide a rejection reason");
      return;
    }

    if (reason.length < 5) {
      toast.error("Rejection reason must be at least 5 characters");
      return;
    }

    setActionId(rejectTarget.id);

    try {
      await updateAdminListingStatus(rejectTarget.id, "REJECTED", reason);

      toast.success("Product rejected successfully");

      if (selectedListing?.id === rejectTarget.id) {
        closeDetails();
      }

      setRejectTarget(null);
      setRejectionReason("");

      await loadListings(true);
    } catch (error) {
      console.error("Failed to reject listing:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to reject product",
      );
    } finally {
      setActionId(null);
    }
  };

  const openRemoveModal = (listing: AdminListing) => {
    setRemoveTarget(listing);
    setRemovalReason("");
  };

  const closeRemoveModal = () => {
    if (actionId) return;

    setRemoveTarget(null);
    setRemovalReason("");
  };

  const handleRemove = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!removeTarget) return;

    const reason = removalReason.trim();

    if (reason.length < 5) {
      toast.error("Removal reason must be at least 5 characters");
      return;
    }

    if (reason.length > 500) {
      toast.error("Removal reason cannot exceed 500 characters");
      return;
    }

    const listing = removeTarget;
    setActionId(listing.id);

    try {
      const removedListing = await removeAdminListing(listing.id, reason);

      toast.success("Listing removed from marketplace", {
        description: listing.title,
      });

      setRemoveTarget(null);
      setRemovalReason("");

      if (selectedListing?.id === listing.id) {
        setSelectedListing(removedListing);
      }

      await loadListings(true);
    } catch (error) {
      console.error("Failed to remove listing:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to remove listing",
      );
    } finally {
      setActionId(null);
    }
  };

  const pendingCount = listings.filter(
    (listing) => listing.status === "PENDING" && !listing.isRemoved,
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-semibold text-[#E47B5D]">
            ADMIN / MODERATION
          </p>

          <h1 className="text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Product Listings
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review seller products and manage marketplace approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadListings(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Listings</p>
            <Package className="text-[#172B3A]" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-[#172B3A]">
            {pagination.total}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Matching current filter</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Pending on This Page
            </p>
            <Clock3 className="text-amber-600" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-amber-600">
            {pendingCount}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Awaiting admin review</p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Current Page</p>
            <CheckCircle2 className="text-green-600" size={21} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-[#172B3A]">
            {pagination.totalPages === 0 ? 0 : page}
            <span className="ml-1 text-base font-medium text-gray-400">
              / {pagination.totalPages}
            </span>
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            {listings.length} listings displayed
          </p>
        </div>
      </section>

      {/* Listings Container */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Search and Filter */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search title, category or location..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFAF8] py-3 pl-10 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                "ALL",
                "PENDING",
                "APPROVED",
                "REJECTED",
                "SOLD",
              ] as AdminListingFilter[]
            ).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleStatusChange(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  status === item
                    ? "bg-[#172B3A] text-white"
                    : "bg-[#F6F4EE] text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item === "ALL" ? "All" : statusLabels[item]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FAFAF8]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Seller</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Loader2
                      size={27}
                      className="mx-auto animate-spin text-[#172B3A]"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading product listings...
                    </p>
                  </td>
                </tr>
              ) : listings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F6F4EE] text-gray-400">
                      <Package size={25} />
                    </div>

                    <h3 className="mt-4 font-semibold text-[#172B3A]">
                      No listings found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Try changing the search or status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                listings.map((listing) => (
                  <tr
                    key={listing.id}
                    className="transition hover:bg-[#FAFAF8]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <ListingImage
                          src={
                            listing.images?.[0]?.displayUrl ||
                            listing.images?.[0]?.url
                          }
                          alt={listing.title}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />

                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate text-sm font-semibold text-[#172B3A]">
                            {listing.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {listing.categoryName || "Uncategorized"}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                            <MapPin size={12} />
                            {listing.location || "Location not provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#172B3A]">
                        {listing.seller?.name || "Unknown Seller"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {listing.seller?.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-bold text-[#172B3A]">
                        {formatPrice(listing.price, listing.currency)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {listing.isRemoved ? (
                        <RemovedBadge />
                      ) : (
                        <StatusBadge status={listing.status} />
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(listing.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(listing)}
                          title="View details"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-[#172B3A] hover:bg-[#172B3A] hover:text-white"
                        >
                          <Eye size={16} />
                        </button>

                        {listing.status === "PENDING" && !listing.isRemoved && (
                          <>
                            <button
                              type="button"
                              onClick={() => openApproveModal(listing)}
                              disabled={actionId === listing.id}
                              title="Approve listing"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-green-200 text-green-600 transition hover:bg-green-600 hover:text-white disabled:opacity-50"
                            >
                              {actionId === listing.id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={17} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => openRejectModal(listing)}
                              disabled={actionId === listing.id}
                              title="Reject listing"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}

                        {!listing.isRemoved && (
                          <button
                            type="button"
                            onClick={() => openRemoveModal(listing)}
                            disabled={actionId === listing.id}
                            title="Remove listing from marketplace"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {actionId === listing.id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && listings.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-[#172B3A]">
                {(page - 1) * ITEMS_PER_PAGE + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-[#172B3A]">
                {Math.min(page * ITEMS_PER_PAGE, pagination.total)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#172B3A]">
                {pagination.total}
              </span>{" "}
              listings
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={!pagination.hasPreviousPage}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="min-w-20 text-center text-sm font-medium text-[#172B3A]">
                Page {page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={!pagination.hasNextPage}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Listing Details Modal */}
      {detailsOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#172B3A]">
                  Product Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Review the product information before making a decision.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            {detailsLoading || !selectedListing ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#172B3A]" />
              </div>
            ) : (
              <div className="space-y-6 p-5 sm:p-6">
                <div className="flex flex-col gap-5 md:flex-row">
                  <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedListing.images?.length ? (
                      selectedListing.images.map((image, index) => (
                        <div
                          key={`${image.id || image.url}-${index}`}
                          className="overflow-hidden rounded-xl border border-gray-100"
                        >
                          <ListingImage
                            src={image.displayUrl || image.url}
                            alt={`${selectedListing.title} ${index + 1}`}
                            className="aspect-square w-full object-cover"
                          />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full flex aspect-video items-center justify-center rounded-xl bg-[#F6F4EE] text-gray-400">
                        <ImageIcon size={32} />
                      </div>
                    )}
                  </div>

                  <div className="w-full rounded-2xl bg-[#F6F4EE] p-5 md:max-w-[250px]">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Listing Status
                    </p>

                    <div className="mt-3">
                      {selectedListing.isRemoved ? (
                        <RemovedBadge />
                      ) : (
                        <StatusBadge status={selectedListing.status} />
                      )}
                    </div>

                    <p className="mt-6 text-xs font-medium text-gray-500">
                      Asking Price
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#172B3A]">
                      {formatPrice(
                        selectedListing.price,
                        selectedListing.currency,
                      )}
                    </p>

                    <p className="mt-5 text-xs text-gray-500">
                      Submitted on {formatDate(selectedListing.createdAt)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#172B3A]">
                    {selectedListing.title}
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                    {selectedListing.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-100 p-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex items-start gap-3">
                    <Tag size={18} className="mt-0.5 text-[#E47B5D]" />
                    <div>
                      <p className="text-xs text-gray-400">Category</p>
                      <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                        {selectedListing.categoryName || "Uncategorized"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Package size={18} className="mt-0.5 text-[#E47B5D]" />
                    <div>
                      <p className="text-xs text-gray-400">Condition</p>
                      <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                        {conditionLabels[selectedListing.condition] ||
                          selectedListing.condition}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="mt-0.5 text-[#E47B5D]" />
                    <div>
                      <p className="text-xs text-gray-400">Location</p>
                      <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                        {selectedListing.location || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays size={18} className="mt-0.5 text-[#E47B5D]" />
                    <div>
                      <p className="text-xs text-gray-400">Created</p>
                      <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                        {formatDate(selectedListing.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Eye size={18} className="mt-0.5 text-[#E47B5D]" />
                    <div>
                      <p className="text-xs text-gray-400">Views</p>
                      <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                        {selectedListing.views || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2">
                    <UserRound size={18} className="text-[#E47B5D]" />
                    <h4 className="font-semibold text-[#172B3A]">
                      Seller Information
                    </h4>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#172B3A]">
                    {selectedListing.seller?.name || "Unknown Seller"}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedListing.seller?.email || "No email available"}
                  </p>
                </div>

                {selectedListing.status === "REJECTED" &&
                  selectedListing.rejectionReason && (
                    <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                      <p className="text-sm font-semibold text-red-700">
                        Rejection Reason
                      </p>
                      <p className="mt-2 text-sm leading-6 text-red-600">
                        {selectedListing.rejectionReason}
                      </p>
                    </div>
                  )}

                {selectedListing.isRemoved && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle size={18} />
                      <p className="text-sm font-semibold">
                        Removed from Marketplace
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-red-700">
                      {selectedListing.removalReason ||
                        "No removal reason was provided."}
                    </p>
                    {selectedListing.removedAt && (
                      <p className="mt-2 text-xs text-red-600">
                        Removed on {formatDate(selectedListing.removedAt)}
                      </p>
                    )}
                  </div>
                )}

                {!selectedListing.isRemoved && (
                  <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                    {selectedListing.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => openRejectModal(selectedListing)}
                          disabled={actionId === selectedListing.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={17} />
                          Reject Listing
                        </button>

                        <button
                          type="button"
                          onClick={() => openApproveModal(selectedListing)}
                          disabled={actionId === selectedListing.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#264456] disabled:opacity-50"
                        >
                          <CheckCircle2 size={17} />
                          Approve Listing
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => openRemoveModal(selectedListing)}
                      disabled={actionId === selectedListing.id}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                      Remove Listing
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      {approveTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeApproveModal();
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#172B3A]">
                    Approve Product?
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Confirm this listing for the marketplace.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeApproveModal}
                disabled={Boolean(actionId)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
                aria-label="Close approval modal"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-6 rounded-xl border border-gray-100 bg-[#F6F4EE] p-4">
              <p className="text-xs font-medium text-gray-500">
                Product to approve
              </p>

              <p className="mt-2 text-sm font-bold text-[#172B3A]">
                {approveTarget.title}
              </p>

              <p className="mt-2 text-sm font-semibold text-[#172B3A]">
                {formatPrice(approveTarget.price, approveTarget.currency)}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Seller: {approveTarget.seller?.name || "Unknown Seller"}
              </p>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Are you sure you want to approve this product? Once approved, it
              can become available in the marketplace.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeApproveModal}
                disabled={Boolean(actionId)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleApprove}
                disabled={Boolean(actionId)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionId === approveTarget.id ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Approving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Confirm Approval
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeRejectModal();
          }}
        >
          <form
            onSubmit={handleReject}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertCircle size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-[#172B3A]">Reject Product</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    The seller will be able to see this reason.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeRejectModal}
                disabled={Boolean(actionId)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-[#172B3A]">
                Product
              </p>

              <p className="rounded-lg bg-[#F6F4EE] px-3 py-2 text-sm text-gray-600">
                {rejectTarget.title}
              </p>

              <label
                htmlFor="rejectionReason"
                className="mb-2 mt-5 block text-sm font-semibold text-[#172B3A]"
              >
                Rejection Reason <span className="text-red-500">*</span>
              </label>

              <textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                placeholder="Explain why this product is being rejected..."
                rows={5}
                maxLength={500}
                required
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {rejectionReason.length}/500
              </p>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeRejectModal}
                disabled={Boolean(actionId)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={Boolean(actionId) || !rejectionReason.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionId === rejectTarget.id ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <XCircle size={17} />
                )}
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Remove Listing Dialog */}
      {removeTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeRemoveModal();
          }}
        >
          <form
            onSubmit={handleRemove}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-[#172B3A]">Remove Listing?</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    This product will no longer appear in the marketplace.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeRemoveModal}
                disabled={Boolean(actionId)}
                aria-label="Close remove listing dialog"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-gray-100 bg-[#F6F4EE] p-4">
              <p className="text-xs font-medium text-gray-500">
                Product to remove
              </p>
              <p className="mt-2 text-sm font-bold text-[#172B3A]">
                {removeTarget.title}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                {formatPrice(removeTarget.price, removeTarget.currency)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Seller: {removeTarget.seller?.name || "Unknown Seller"}
              </p>
            </div>

            <div className="mt-5">
              <label
                htmlFor="removalReason"
                className="mb-2 block text-sm font-semibold text-[#172B3A]"
              >
                Removal Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                id="removalReason"
                value={removalReason}
                onChange={(event) => setRemovalReason(event.target.value)}
                placeholder="Explain why this listing is being removed..."
                rows={5}
                minLength={5}
                maxLength={500}
                required
                disabled={actionId === removeTarget.id}
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A] disabled:bg-gray-50"
              />
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-xs text-gray-400">
                  Required: 5–500 characters.
                </p>
                <p className="text-xs text-gray-400">
                  {removalReason.length}/500
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              This is a soft removal. The listing record and existing order
              history are preserved.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeRemoveModal}
                disabled={Boolean(actionId)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(actionId) || removalReason.trim().length < 5}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionId === removeTarget.id ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Confirm Removal
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
