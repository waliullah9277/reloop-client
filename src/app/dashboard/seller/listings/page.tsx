"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMySellerListings,
  type SellerListing,
} from "@/services/seller.service";

const ITEMS_PER_PAGE = 10;

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  SOLD: "bg-blue-100 text-blue-700",
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SOLD: "Sold",
};

const conditionLabels: Record<string, string> = {
  NEW: "Brand New",
  LIKE_NEW: "Like New",
  GOOD: "Good",
  FAIR: "Fair",
};

function formatPrice(price: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: string) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ListingCard({ listing }: { listing: SellerListing }) {
  const image = listing.images?.[0]?.displayUrl || listing.images?.[0]?.url;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        {/* Product Image */}
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-[#F6F4EE] sm:h-32 sm:w-36">
          {image ? (
            <img
              src={image}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#172B3A]/30">
              <Package size={38} />
            </div>
          )}

          {listing.images?.length > 1 && (
            <span className="absolute bottom-2 right-2 rounded-lg bg-[#172B3A]/80 px-2 py-1 text-xs font-medium text-white">
              +{listing.images.length - 1} photos
            </span>
          )}
        </div>

        {/* Product Information */}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                statusStyles[listing.status] || "bg-gray-100 text-gray-600"
              }`}
            >
              {statusLabels[listing.status] || listing.status}
            </span>

            <span className="rounded-full bg-[#F6F4EE] px-3 py-1 text-xs font-medium text-[#172B3A]/70">
              {conditionLabels[listing.condition] || listing.condition}
            </span>
          </div>

          <h3 className="line-clamp-1 text-lg font-bold text-[#172B3A]">
            {listing.title}
          </h3>

          <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#172B3A]/60">
            {listing.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#172B3A]/55">
            <span className="flex items-center gap-1">
              <Tag size={14} />
              {listing.categoryName}
            </span>

            <span className="flex items-center gap-1">
              <MapPin size={14} />
              {listing.location}
            </span>

            <span className="flex items-center gap-1">
              <CalendarDays size={14} />
              {formatDate(listing.createdAt)}
            </span>

            <span className="flex items-center gap-1">
              <Eye size={14} />
              {listing.views} views
            </span>
          </div>

          {listing.status === "REJECTED" && listing.rejectionReason && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              <strong>Reason:</strong> {listing.rejectionReason}
            </div>
          )}
        </div>

        {/* Price */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#172B3A]/10 pt-3 sm:min-w-36 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <div>
            <p className="text-xs text-[#172B3A]/50">Listing Price</p>
            <p className="mt-1 text-xl font-extrabold text-[#172B3A]">
              {formatPrice(listing.price, listing.currency)}
            </p>
          </div>

          <span className="flex items-center gap-1 text-xs font-medium text-[#172B3A]/50">
            Listing #{listing.id.slice(-6)}
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function SellerListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMySellerListings(page, ITEMS_PER_PAGE);

      setListings(response.listings);
      setTotal(response.pagination.total);
      setTotalPages(response.pagination.totalPages);
    } catch (err) {
      console.error("Failed to load seller listings:", err);

      setError("We couldn't load your listings. Please try again.");
      toast.error("Failed to load your listings");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  return (
    <div className="min-h-screen bg-[#F6F4EE] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-[#E47B5D]">
              SELLER WORKSPACE
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#172B3A] sm:text-3xl">
              My Listings
            </h1>

            <p className="mt-2 text-sm text-[#172B3A]/60">
              Manage and track all your listed products.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadListings}
              disabled={loading}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#172B3A]/15 bg-white px-4 text-sm font-semibold text-[#172B3A] transition hover:bg-[#172B3A]/5 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              href="/dashboard/seller/add-product"
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-4 text-sm font-semibold text-white transition hover:bg-[#263F50]"
            >
              <Plus size={17} />
              Add Product
            </Link>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#172B3A]/55">Total Listings</p>
                <h2 className="mt-2 text-3xl font-extrabold text-[#172B3A]">
                  {loading ? "—" : total}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <Package size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#172B3A]/55">Current Page</p>
                <h2 className="mt-2 text-3xl font-extrabold text-[#172B3A]">
                  {loading ? "—" : page}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Clock3 size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#172B3A]/55">Total Pages</p>
                <h2 className="mt-2 text-3xl font-extrabold text-[#172B3A]">
                  {loading ? "—" : totalPages}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#E47B5D]">
                <CalendarDays size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Listings */}
        <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#172B3A]">
                Your Products
              </h2>
              <p className="mt-1 text-sm text-[#172B3A]/50">
                Products you've added to ReLoop.
              </p>
            </div>

            <span className="rounded-full bg-[#F6F4EE] px-3 py-1.5 text-xs font-semibold text-[#172B3A]/70">
              {total} products
            </span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse flex-col gap-4 rounded-2xl border border-[#172B3A]/10 p-4 sm:flex-row"
                >
                  <div className="h-40 w-full rounded-xl bg-gray-200 sm:h-32 sm:w-36" />

                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-28 rounded bg-gray-200" />
                    <div className="h-5 w-2/3 rounded bg-gray-200" />
                    <div className="h-4 w-full rounded bg-gray-200" />
                    <div className="h-4 w-1/2 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle size={42} className="text-red-400" />

              <h3 className="mt-4 text-lg font-bold text-[#172B3A]">
                Something went wrong
              </h3>

              <p className="mt-2 text-sm text-[#172B3A]/55">{error}</p>

              <button
                type="button"
                onClick={loadListings}
                className="mt-5 rounded-xl bg-[#172B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#263F50]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && listings.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D7F36B]/30 text-[#172B3A]">
                <Package size={36} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#172B3A]">
                No listings yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#172B3A]/55">
                You haven't added any products yet. Start listing your pre-loved
                items and give them a second life.
              </p>

              <Link
                href="/dashboard/seller/add-product"
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
              >
                <Plus size={17} />
                Create Your First Listing
              </Link>
            </div>
          )}

          {/* Product List */}
          {!loading && !error && listings.length > 0 && (
            <div className="space-y-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-[#172B3A]/10 pt-5 sm:flex-row">
              <p className="text-sm text-[#172B3A]/55">
                Showing page{" "}
                <span className="font-bold text-[#172B3A]">{page}</span> of{" "}
                <span className="font-bold text-[#172B3A]">{totalPages}</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="flex h-10 items-center gap-1 rounded-xl border border-[#172B3A]/15 px-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[#D7F36B] px-3 text-sm font-bold text-[#172B3A]">
                  {page}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className="flex h-10 items-center gap-1 rounded-xl border border-[#172B3A]/15 px-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
