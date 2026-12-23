"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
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
  Trash2,
  X,
  Pencil,
  ImagePlus,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMySellerListings,
  updateMySellerListing,
  deleteMySellerListing,
  type SellerListing,
  type ListingCondition,
} from "@/services/seller.service";

import { getActiveCategories } from "@/services/admin.service";

const ITEMS_PER_PAGE = 10;
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

type CategoryOption = {
  id: string;
  name: string;
};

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

// ==========================================
// Listing Card
// ==========================================

function ListingCard({
  listing,
  onEdit,
  onDelete,
}: {
  listing: SellerListing;
  onEdit: (listing: SellerListing) => void;
  onDelete: (listing: SellerListing) => void;
}) {
  const image = listing.images?.[0]?.displayUrl || listing.images?.[0]?.url;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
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

        <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-[#172B3A]/10 pt-3 sm:min-w-40 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <div>
            <p className="text-xs text-[#172B3A]/50">Listing Price</p>
            <p className="mt-1 text-xl font-extrabold text-[#172B3A]">
              {formatPrice(listing.price, listing.currency)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(listing)}
              disabled={listing.status === "SOLD"}
              className="flex items-center gap-1.5 rounded-lg border border-[#172B3A]/15 px-3 py-2 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pencil size={13} />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(listing)}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ==========================================
// Main Page
// ==========================================

export default function SellerListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingListing, setEditingListing] = useState<SellerListing | null>(
    null,
  );

  const [deletingListing, setDeletingListing] = useState<SellerListing | null>(
    null,
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    price: "",
    condition: "GOOD" as ListingCondition,
    location: "",
  });

  // New image files
  const [newImages, setNewImages] = useState<File[]>([]);

  // IDs of existing images to keep
  const [keptImageIds, setKeptImageIds] = useState<string[]>([]);

  // ==========================================
  // Load Listings
  // ==========================================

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

  // ==========================================
  // Load Active Categories
  // ==========================================

  useEffect(() => {
    async function loadCategories() {
      try {
        setCategoriesLoading(true);

        const response = await getActiveCategories();
        const result = response as unknown;

        let categoryData: any[] = [];

        if (Array.isArray(result)) {
          categoryData = result;
        } else if (
          result &&
          typeof result === "object" &&
          "categories" in result &&
          Array.isArray((result as { categories: unknown }).categories)
        ) {
          categoryData = (result as { categories: any[] }).categories;
        } else if (result && typeof result === "object" && "data" in result) {
          const data = (result as { data: unknown }).data;

          if (Array.isArray(data)) {
            categoryData = data;
          } else if (
            data &&
            typeof data === "object" &&
            "categories" in data &&
            Array.isArray((data as { categories: unknown }).categories)
          ) {
            categoryData = (data as { categories: any[] }).categories;
          }
        }

        const formattedCategories = categoryData
          .map((category) => ({
            id: String(category.id || category._id || ""),
            name: String(category.name || ""),
          }))
          .filter((category) => category.id && category.name);

        setCategories(formattedCategories);
      } catch (error) {
        console.error("Failed to load categories:", error);
        toast.error("Could not load product categories");
      } finally {
        setCategoriesLoading(false);
      }
    }

    loadCategories();
  }, []);

  // ==========================================
  // Open Edit Modal
  // ==========================================

  const openEditModal = (listing: SellerListing) => {
    setEditingListing(listing);

    setEditForm({
      title: listing.title,
      description: listing.description,
      categoryId: listing.categoryId,
      price: String(listing.price),
      condition: listing.condition,
      location: listing.location,
    });

    setKeptImageIds(listing.images.map((image) => image.id));
    setNewImages([]);
  };

  // ==========================================
  // Close Edit Modal
  // ==========================================

  const closeEditModal = () => {
    if (saving) return;

    setEditingListing(null);
    setKeptImageIds([]);
    setNewImages([]);
  };

  // ==========================================
  // Remove Existing Image
  // ==========================================

  const handleRemoveExistingImage = (imageId: string) => {
    setKeptImageIds((previous) => previous.filter((id) => id !== imageId));
  };

  // ==========================================
  // Restore Existing Image
  // ==========================================

  const handleRestoreExistingImage = (imageId: string) => {
    if (keptImageIds.length + newImages.length >= MAX_IMAGES) {
      toast.error("Maximum 5 images are allowed");
      return;
    }

    setKeptImageIds((previous) => [...previous, imageId]);
  };

  // ==========================================
  // Update Listing
  // ==========================================

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingListing) return;

    if (
      !editForm.title.trim() ||
      !editForm.description.trim() ||
      !editForm.categoryId ||
      !editForm.location.trim() ||
      !Number.isFinite(Number(editForm.price)) ||
      Number(editForm.price) <= 0
    ) {
      toast.error("Please complete all required fields");
      return;
    }

    const finalImageCount = keptImageIds.length + newImages.length;

    if (finalImageCount < 1) {
      toast.error("Please keep or upload at least one product image");
      return;
    }

    if (finalImageCount > MAX_IMAGES) {
      toast.error("Maximum 5 images are allowed");
      return;
    }

    try {
      setSaving(true);

      await updateMySellerListing(editingListing.id, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        categoryId: editForm.categoryId,
        price: Number(editForm.price),
        condition: editForm.condition,
        location: editForm.location.trim(),
        keepImageIds: keptImageIds,
        images: newImages,
      });

      toast.success("Listing updated and sent for approval");

      setEditingListing(null);
      setKeptImageIds([]);
      setNewImages([]);

      await loadListings();
    } catch (error) {
      console.error("Update listing error:", error);

      const message =
        error instanceof Error ? error.message : "Failed to update listing";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // Delete Listing
  // ==========================================

  const handleDelete = async () => {
    if (!deletingListing) return;

    try {
      setDeleting(true);

      await deleteMySellerListing(deletingListing.id);

      toast.success("Listing deleted successfully");
      setDeletingListing(null);

      if (listings.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadListings();
      }
    } catch (error) {
      console.error("Delete listing error:", error);
      toast.error("Failed to delete listing");
    } finally {
      setDeleting(false);
    }
  };

  // ==========================================
  // Image Selection
  // ==========================================

  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const remainingSlots = MAX_IMAGES - keptImageIds.length;

    if (files.length > remainingSlots) {
      toast.error(`You can select only ${remainingSlots} more image(s).`);
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    const invalidFile = files.find((file) => !allowedTypes.includes(file.type));

    if (invalidFile) {
      toast.error("Only JPEG, PNG, WebP and AVIF images are allowed");
      event.target.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > MAX_IMAGE_SIZE);

    if (oversizedFile) {
      toast.error("Each image must be under 10MB");
      event.target.value = "";
      return;
    }

    setNewImages(files);
    event.target.value = "";
  };

  // ==========================================
  // Remove New Image
  // ==========================================

  const removeNewImage = (indexToRemove: number) => {
    setNewImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove),
    );
  };

  // ==========================================
  // Render
  // ==========================================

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

        {/* Listings Section */}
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
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onEdit={openEditModal}
                  onDelete={setDeletingListing}
                />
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
                  onClick={() =>
                    setPage((previous) => Math.max(1, previous - 1))
                  }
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
                    setPage((previous) => Math.min(totalPages, previous + 1))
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

      {/* ======================================
          Edit Listing Modal
      ====================================== */}

      {editingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B3A]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#172B3A]">
                  Edit Listing
                </h2>

                <p className="mt-1 text-sm text-[#172B3A]/50">
                  Update your product information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#172B3A]/60 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              {/* Title */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                  Product Title
                </label>

                <input
                  required
                  maxLength={120}
                  value={editForm.title}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      title: event.target.value,
                    })
                  }
                  placeholder="Enter product title"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#172B3A]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                  Description
                </label>

                <textarea
                  required
                  rows={4}
                  maxLength={3000}
                  value={editForm.description}
                  onChange={(event) =>
                    setEditForm({
                      ...editForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe your product"
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#172B3A]"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {editForm.description.length}/3000
                </p>
              </div>

              {/* Category and Price */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                    Category
                  </label>

                  <select
                    required
                    value={editForm.categoryId}
                    disabled={categoriesLoading}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        categoryId: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#172B3A] disabled:opacity-50"
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : "Select category"}
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {!categoriesLoading && categories.length === 0 && (
                    <p className="mt-1 text-xs text-red-500">
                      No active categories available.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                    Price (BDT)
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={editForm.price}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        price: event.target.value,
                      })
                    }
                    placeholder="Enter price"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#172B3A]"
                  />
                </div>
              </div>

              {/* Condition and Location */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                    Condition
                  </label>

                  <select
                    value={editForm.condition}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        condition: event.target.value as ListingCondition,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#172B3A]"
                  >
                    <option value="NEW">Brand New</option>
                    <option value="LIKE_NEW">Like New</option>
                    <option value="GOOD">Good</option>
                    <option value="FAIR">Fair</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                    Location
                  </label>

                  <input
                    required
                    maxLength={150}
                    value={editForm.location}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        location: event.target.value,
                      })
                    }
                    placeholder="e.g. Dhanmondi, Dhaka"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#172B3A]"
                  />
                </div>
              </div>

              {/* Existing Images */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="block text-sm font-semibold text-[#172B3A]">
                    Current Product Images
                  </label>

                  <span className="text-xs text-[#172B3A]/50">
                    {keptImageIds.length} kept
                  </span>
                </div>

                {editingListing.images?.length ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {editingListing.images.map((image, index) => {
                      const isKept = keptImageIds.includes(image.id);

                      return (
                        <div
                          key={`${image.id}-${index}`}
                          className={`relative aspect-square overflow-hidden rounded-xl border bg-[#F6F4EE] ${
                            isKept
                              ? "border-gray-200"
                              : "border-red-300 opacity-40"
                          }`}
                        >
                          <img
                            src={image.displayUrl || image.url}
                            alt={`${editingListing.title} ${index + 1}`}
                            className="h-full w-full object-cover"
                          />

                          {isKept ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveExistingImage(image.id)
                              }
                              disabled={saving}
                              aria-label="Remove existing image"
                              title="Remove image"
                              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow transition hover:bg-red-700 disabled:opacity-50"
                            >
                              <X size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleRestoreExistingImage(image.id)
                              }
                              disabled={saving}
                              title="Restore image"
                              className="absolute inset-0 flex items-center justify-center bg-black/20"
                            >
                              <span className="flex items-center gap-1 rounded-md bg-[#172B3A] px-2 py-1 text-[10px] font-bold text-white">
                                <RotateCcw size={12} />
                                RESTORE
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">
                    No product images available.
                  </p>
                )}

                <p className="mt-2 text-xs text-[#172B3A]/50">
                  Remove an image with the red X. You can restore it before
                  saving.
                </p>
              </div>

              {/* New Images */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="block text-sm font-semibold text-[#172B3A]">
                    Add New Images
                  </label>

                  <span className="text-xs text-[#172B3A]/50">
                    {keptImageIds.length + newImages.length}/{MAX_IMAGES}
                  </span>
                </div>

                <p className="mb-3 text-xs leading-5 text-[#172B3A]/50">
                  Add new photos to your listing. Existing images you keep will
                  remain. Maximum 5 images in total, 10MB each.
                </p>

                <label
                  className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[#172B3A]/25 bg-[#F6F4EE]/50 px-4 py-5 text-center transition ${
                    keptImageIds.length + newImages.length >= MAX_IMAGES
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:bg-[#F6F4EE]"
                  }`}
                >
                  <ImagePlus size={25} className="text-[#172B3A]/60" />

                  <span className="mt-2 text-sm font-semibold text-[#172B3A]">
                    Choose new images
                  </span>

                  <span className="mt-1 text-xs text-[#172B3A]/50">
                    JPEG, PNG, WebP or AVIF
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    disabled={
                      keptImageIds.length + newImages.length >= MAX_IMAGES
                    }
                    onChange={handleImageSelection}
                    className="hidden"
                  />
                </label>

                {newImages.length > 0 && (
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3">
                    <p className="text-sm font-semibold text-emerald-700">
                      {newImages.length} new image(s) selected
                    </p>

                    <ul className="mt-2 space-y-2">
                      {newImages.map((file, index) => (
                        <li
                          key={`${file.name}-${index}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="truncate text-xs text-emerald-700">
                            {file.name}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeNewImage(index)}
                            disabled={saving}
                            className="shrink-0 rounded-md p-1 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                            aria-label={`Remove ${file.name}`}
                          >
                            <X size={15} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Image Count Warning */}
              {keptImageIds.length + newImages.length === 0 && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
                  At least one product image is required.
                </div>
              )}

              {/* Approval Notice */}
              <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                <strong>Note:</strong> After updating your listing, it will be
                sent for admin approval again.
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeEditModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    categoriesLoading ||
                    categories.length === 0 ||
                    keptImageIds.length + newImages.length === 0 ||
                    keptImageIds.length + newImages.length > MAX_IMAGES
                  }
                  className="rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          Delete Confirmation Modal
      ====================================== */}

      {deletingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B3A]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#172B3A]">
              Delete this listing?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#172B3A]/60">
              Are you sure you want to delete{" "}
              <strong>{deletingListing.title}</strong>? This action cannot be
              undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingListing(null)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Listing"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
