"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Tag,
  MapPin,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  PackageSearch,
  X,
  ArrowRight,
} from "lucide-react";

import { motion } from "motion/react";
import { toast } from "sonner";

import {
  getPublicListings,
  type PublicListing,
  type ListingCondition,
  type ListingSort,
  type GetPublicListingsParams,
  type PublicListingsPagination,
} from "@/services/listing.service";

import {
  getActiveCategories,
  type PublicCategory,
} from "@/services/admin.service";

import WishlistButton from "@/components/wishlist/wishlist-button";

/* -------------------------------------------------------
   CONSTANTS
------------------------------------------------------- */

const PRODUCTS_PER_PAGE = 9;

/* -------------------------------------------------------
   FILTER OPTIONS
------------------------------------------------------- */

const CONDITION_OPTIONS: {
  label: string;
  value: ListingCondition | "ALL";
}[] = [
  { label: "All Conditions", value: "ALL" },
  { label: "Brand New", value: "NEW" },
  { label: "Like New", value: "LIKE_NEW" },
  { label: "Good", value: "GOOD" },
  { label: "Fair", value: "FAIR" },
];

const SORT_OPTIONS: {
  label: string;
  value: ListingSort;
}[] = [
  { label: "Newest First", value: "NEWEST" },
  { label: "Price: Low to High", value: "PRICE_LOW" },
  { label: "Price: High to Low", value: "PRICE_HIGH" },
  { label: "Most Popular", value: "POPULAR" },
];

const INITIAL_PAGINATION: PublicListingsPagination = {
  page: 1,
  limit: PRODUCTS_PER_PAGE,
  total: 0,
  totalPages: 0,
};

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

function updateQueryParameter(
  router: ReturnType<typeof useRouter>,
  key: string,
  value: string,
) {
  const params = new URLSearchParams(window.location.search);

  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }

  const query = params.toString();

  router.replace(query ? `/products?${query}` : "/products", {
    scroll: false,
  });
}

/* -------------------------------------------------------
   PRODUCTS PAGE
------------------------------------------------------- */

export default function ProductsPage() {
  const router = useRouter();

  const [listings, setListings] = useState<PublicListing[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState("");

  // Search
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Category and condition
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState<ListingCondition | "ALL">("ALL");

  // Price
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");

  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();

  // Location
  const [locationInput, setLocationInput] = useState("");
  const [location, setLocation] = useState("");

  // Sorting and pagination
  const [sort, setSort] = useState<ListingSort>("NEWEST");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] =
    useState<PublicListingsPagination>(INITIAL_PAGINATION);

  /* -------------------------------------------------------
     INITIALIZE URL SEARCH PARAMETERS
  ------------------------------------------------------- */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const initialSearch = params.get("search") || "";
    const initialLocation = params.get("location") || "";

    setSearchInput(initialSearch);
    setSearch(initialSearch);

    setLocationInput(initialLocation);
    setLocation(initialLocation);
  }, []);

  /* -------------------------------------------------------
     LOAD ACTIVE CATEGORIES
  ------------------------------------------------------- */

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      try {
        const data = await getActiveCategories();

        if (isMounted) {
          setCategories(data);

          const params = new URLSearchParams(window.location.search);
          const categorySlug = params.get("category");

          if (categorySlug) {
            const matchedCategory = data.find(
              (category) => category.slug === categorySlug,
            );

            if (matchedCategory) {
              setCategoryId(matchedCategory.id);
            }
          }
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
        toast.error("Unable to load categories.");
      } finally {
        if (isMounted) {
          setCategoryLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  /* -------------------------------------------------------
     FETCH PUBLIC LISTINGS
  ------------------------------------------------------- */

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params: GetPublicListingsParams = {
        page,
        limit: PRODUCTS_PER_PAGE,
        search,
        categoryId,
        condition,
        sort,
        minPrice,
        maxPrice,
        location,
      };

      const response = await getPublicListings(params);

      setListings(response.data.listings);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Failed to fetch public listings:", error);

      setListings([]);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryId, condition, sort, minPrice, maxPrice, location]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  /* -------------------------------------------------------
     SEARCH SUBMISSION
  ------------------------------------------------------- */

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextSearch = searchInput.trim();

    setPage(1);
    setSearch(nextSearch);

    updateQueryParameter(router, "search", nextSearch);
  }

  /* -------------------------------------------------------
     LOCATION FILTER
  ------------------------------------------------------- */

  function handleLocationFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextLocation = locationInput.trim();

    if (nextLocation.length > 100) {
      toast.error("Location cannot exceed 100 characters.");
      return;
    }

    setPage(1);
    setLocation(nextLocation);

    updateQueryParameter(router, "location", nextLocation);
  }

  /* -------------------------------------------------------
     PRICE FILTER
  ------------------------------------------------------- */

  function handlePriceFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const min = minPriceInput.trim() ? Number(minPriceInput) : undefined;

    const max = maxPriceInput.trim() ? Number(maxPriceInput) : undefined;

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      toast.error("Please enter valid prices.");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      toast.error("Minimum price cannot exceed maximum price.");
      return;
    }

    setPage(1);
    setMinPrice(min);
    setMaxPrice(max);
  }

  /* -------------------------------------------------------
     CLEAR ALL FILTERS
  ------------------------------------------------------- */

  function clearFilters() {
    setSearchInput("");
    setSearch("");

    setCategoryId("");
    setCondition("ALL");

    setMinPriceInput("");
    setMaxPriceInput("");

    setMinPrice(undefined);
    setMaxPrice(undefined);

    setLocationInput("");
    setLocation("");

    setSort("NEWEST");
    setPage(1);

    router.replace("/products", {
      scroll: false,
    });
  }

  /* -------------------------------------------------------
     ACTIVE FILTER CHECK
  ------------------------------------------------------- */

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(categoryId) ||
    condition !== "ALL" ||
    minPrice !== undefined ||
    maxPrice !== undefined ||
    Boolean(location);

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      {/* Page Header */}
      <section className="border-b border-[#172B3A]/10 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 flex items-center gap-2">
            <ShoppingBag size={16} className="text-[#E47B5D]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
              ReLoop Marketplace
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl lg:text-5xl">
            Explore All <span className="text-[#E47B5D]">Products.</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#64717A]">
            Discover quality pre-loved products, find amazing deals and give
            great items a second life.
          </p>

          <div className="mt-7 flex items-center gap-2 text-xs text-[#849098]">
            <span>Home</span>
            <span>/</span>
            <span className="font-semibold text-[#172B3A]">Products</span>
          </div>
        </div>
      </section>

      {/* Products Content */}
      <section className="px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="mb-8 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#849098]"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search products, brands or keywords..."
                className="h-12 w-full rounded-xl border border-[#172B3A]/10 bg-white pl-12 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A9AE] focus:border-[#E47B5D] focus:ring-2 focus:ring-[#E47B5D]/10"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-7 text-sm font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
            >
              <Search size={17} />
              Search Products
            </button>
          </form>

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
            {/* Sidebar Filters */}
            <aside className="rounded-xl border border-[#172B3A]/10 bg-white p-5">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={17} className="text-[#E47B5D]" />

                  <h2 className="font-heading text-base font-bold text-[#172B3A]">
                    Filters
                  </h2>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-[#E47B5D] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="border-b border-[#172B3A]/10 pb-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                  Categories
                </h3>

                {categoryLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((item) => (
                      <div
                        key={item}
                        className="h-4 w-3/4 animate-pulse rounded bg-[#EAE8E0]"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="max-h-56 space-y-3 overflow-y-auto">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#64717A]">
                      <input
                        type="radio"
                        name="category"
                        checked={categoryId === ""}
                        onChange={() => {
                          setCategoryId("");
                          setPage(1);
                        }}
                        className="accent-[#E47B5D]"
                      />
                      All Categories
                    </label>

                    {categories.map((category) => (
                      <label
                        key={category.id}
                        className="flex cursor-pointer items-center gap-2.5 text-sm text-[#64717A] transition hover:text-[#E47B5D]"
                      >
                        <input
                          type="radio"
                          name="category"
                          checked={categoryId === category.id}
                          onChange={() => {
                            setCategoryId(category.id);
                            setPage(1);
                          }}
                          className="accent-[#E47B5D]"
                        />

                        <span className="truncate">{category.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Condition Filter */}
              <div className="border-b border-[#172B3A]/10 py-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                  Condition
                </h3>

                <div className="space-y-3">
                  {CONDITION_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-[#64717A]"
                    >
                      <input
                        type="radio"
                        name="condition"
                        checked={condition === option.value}
                        onChange={() => {
                          setCondition(option.value);
                          setPage(1);
                        }}
                        className="accent-[#E47B5D]"
                      />

                      {option.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <form
                onSubmit={handlePriceFilter}
                className="border-b border-[#172B3A]/10 py-5"
              >
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                  Price Range
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPriceInput}
                    onChange={(event) => setMinPriceInput(event.target.value)}
                    placeholder="Min ৳"
                    className="h-10 min-w-0 rounded-lg border border-[#172B3A]/10 px-3 text-xs text-[#172B3A] outline-none focus:border-[#E47B5D]"
                  />

                  <input
                    type="number"
                    min="0"
                    value={maxPriceInput}
                    onChange={(event) => setMaxPriceInput(event.target.value)}
                    placeholder="Max ৳"
                    className="h-10 min-w-0 rounded-lg border border-[#172B3A]/10 px-3 text-xs text-[#172B3A] outline-none focus:border-[#E47B5D]"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-3 h-10 w-full rounded-lg bg-[#172B3A] text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                >
                  Apply Price
                </button>
              </form>

              {/* Location Filter */}
              <form onSubmit={handleLocationFilter} className="pt-5">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#172B3A]">
                  <MapPin size={14} className="text-[#E47B5D]" />
                  Location
                </h3>

                <input
                  type="text"
                  value={locationInput}
                  maxLength={100}
                  onChange={(event) => setLocationInput(event.target.value)}
                  placeholder="e.g. Dhaka, Chattogram"
                  className="h-10 w-full rounded-lg border border-[#172B3A]/10 px-3 text-xs text-[#172B3A] outline-none transition placeholder:text-[#A0A9AE] focus:border-[#E47B5D]"
                />

                <button
                  type="submit"
                  className="mt-3 h-10 w-full rounded-lg bg-[#172B3A] text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                >
                  Apply Location
                </button>
              </form>
            </aside>

            {/* Products Area */}
            <div className="min-w-0">
              {/* Results Header */}
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                    All Products
                  </h2>

                  <p className="mt-1 text-xs text-[#849098]">
                    {loading
                      ? "Loading products..."
                      : `${pagination.total} products found`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-xs font-medium text-[#64717A]">
                    Sort by:
                  </span>

                  <select
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value as ListingSort);
                      setPage(1);
                    }}
                    className="h-10 min-w-0 rounded-lg border border-[#172B3A]/10 bg-white px-3 text-xs font-medium text-[#172B3A] outline-none focus:border-[#E47B5D]"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Filter Tags */}
              {hasActiveFilters && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  {search && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-[#172B3A]">
                      Search: {search}
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setSearchInput("");
                          setPage(1);

                          updateQueryParameter(router, "search", "");
                        }}
                        aria-label="Remove search filter"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  )}

                  {categoryId && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-[#172B3A]">
                      {categories.find((item) => item.id === categoryId)
                        ?.name || "Category"}

                      <button
                        type="button"
                        onClick={() => {
                          setCategoryId("");
                          setPage(1);
                        }}
                        aria-label="Remove category filter"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  )}

                  {condition !== "ALL" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-[#172B3A]">
                      {formatCondition(condition)}

                      <button
                        type="button"
                        onClick={() => {
                          setCondition("ALL");
                          setPage(1);
                        }}
                        aria-label="Remove condition filter"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  )}

                  {(minPrice !== undefined || maxPrice !== undefined) && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-[#172B3A]">
                      Price Range
                      <button
                        type="button"
                        onClick={() => {
                          setMinPrice(undefined);
                          setMaxPrice(undefined);
                          setMinPriceInput("");
                          setMaxPriceInput("");
                          setPage(1);
                        }}
                        aria-label="Remove price filter"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  )}

                  {location && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-[#172B3A]">
                      <MapPin size={12} />
                      Location: {location}
                      <button
                        type="button"
                        onClick={() => {
                          setLocation("");
                          setLocationInput("");
                          setPage(1);

                          updateQueryParameter(router, "location", "");
                        }}
                        aria-label="Remove location filter"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  )}
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                  {Array.from({ length: PRODUCTS_PER_PAGE }).map((_, index) => (
                    <div
                      key={index}
                      className="animate-pulse overflow-hidden rounded-xl border border-[#172B3A]/10 bg-white"
                    >
                      <div className="aspect-[4/3] bg-[#EAE8E0]" />

                      <div className="space-y-3 p-4">
                        <div className="h-3 w-1/3 rounded bg-[#EAE8E0]" />
                        <div className="h-4 w-3/4 rounded bg-[#EAE8E0]" />
                        <div className="h-4 w-1/2 rounded bg-[#EAE8E0]" />
                        <div className="h-9 rounded bg-[#EAE8E0]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Error State */}
              {!loading && error && (
                <div className="rounded-xl border border-[#E47B5D]/20 bg-white px-5 py-12 text-center">
                  <PackageSearch
                    size={36}
                    className="mx-auto mb-3 text-[#E47B5D]"
                  />

                  <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                    Unable to Load Products
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm text-[#849098]">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={fetchListings}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    <RefreshCw size={14} />
                    Try Again
                  </button>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && listings.length === 0 && (
                <div className="rounded-xl border border-[#172B3A]/10 bg-white px-5 py-16 text-center">
                  <PackageSearch
                    size={42}
                    className="mx-auto mb-4 text-[#E47B5D]"
                  />

                  <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                    No Products Found
                  </h3>

                  <p className="mt-2 text-sm text-[#849098]">
                    We couldn&apos;t find any products matching your filters.
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

              {/* Product Grid */}
              {!loading && !error && listings.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                  {listings.map((listing, index) => {
                    const image =
                      listing.images?.[0]?.displayUrl ||
                      listing.images?.[0]?.url;

                    const isSold = listing.availability === "SOLD";

                    return (
                      <motion.article
                        key={listing.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: index * 0.04,
                        }}
                        className="group relative min-w-0 overflow-hidden rounded-xl border border-[#172B3A]/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      >
                        <Link
                          href={`/products/${listing.id}`}
                          className="block"
                          aria-label={`View details for ${listing.title}`}
                        >
                          {/* Product Image */}
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE8E0]">
                            {image ? (
                              <img
                                src={image}
                                alt={listing.title}
                                loading="lazy"
                                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${
                                  isSold ? "grayscale-[35%]" : ""
                                }`}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <ShoppingBag
                                  size={36}
                                  className="text-[#A0A9AE]"
                                />
                              </div>
                            )}

                            {isSold ? (
                              <span className="absolute left-2.5 top-2.5 rounded-full bg-red-600 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white shadow sm:text-xs">
                                SOLD
                              </span>
                            ) : (
                              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#D7F36B] px-2.5 py-1 text-[9px] font-bold text-[#172B3A] sm:text-[10px]">
                                Approved
                              </span>
                            )}

                            <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#E47B5D] px-2 py-1 text-[9px] font-bold text-white">
                              {formatCondition(listing.condition)}
                            </span>
                          </div>

                          {/* Product Details */}
                          <div className="p-3 pb-0 sm:p-4 sm:pb-0">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#E47B5D]">
                              {listing.categoryName}
                            </p>

                            <h3 className="mt-1.5 line-clamp-2 min-h-10 font-heading text-sm font-bold text-[#172B3A] transition group-hover:text-[#E47B5D] sm:text-base">
                              {listing.title}
                            </h3>

                            <div className="mt-3">
                              <span className="text-sm font-bold text-[#172B3A] sm:text-base">
                                {formatPrice(listing.price)}
                              </span>
                            </div>

                            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#849098]">
                              <MapPin size={12} className="shrink-0" />

                              <span className="truncate">
                                {listing.location}
                              </span>
                            </div>

                            <p className="mt-2 truncate text-[10px] text-[#849098]">
                              Sold by {listing.seller?.name || "ReLoop Seller"}
                            </p>
                          </div>
                        </Link>

                        <WishlistButton
                          listingId={listing.id}
                          disabled={
                            listing.availability === "SOLD" ||
                            listing.availability === "RESERVED"
                          }
                        />

                        {/* Card Footer */}
                        <div className="p-3 pt-3 sm:p-4 sm:pt-3">
                          <div className="flex items-center justify-between border-t border-[#172B3A]/10 pt-3">
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#64717A]">
                              <Tag size={11} />
                              {listing.views} views
                            </span>

                            <span className="text-[10px] font-semibold text-[#E47B5D]">
                              ReLoop Marketplace
                            </span>
                          </div>

                          <Link
                            href={`/products/${listing.id}`}
                            className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-xs font-bold transition ${
                              isSold
                                ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                : "bg-[#172B3A] text-white hover:bg-[#D7F36B] hover:text-[#172B3A]"
                            }`}
                          >
                            {isSold ? "View Sold Product" : "View Details"}

                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {!loading && !error && pagination.totalPages > 1 && (
                <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((previous) => Math.max(1, previous - 1));

                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    className="flex h-10 items-center gap-1 rounded-lg border border-[#172B3A]/10 bg-white px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#D7F36B] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  {Array.from(
                    { length: pagination.totalPages },
                    (_, index) => index + 1,
                  )
                    .filter(
                      (number) =>
                        number === 1 ||
                        number === pagination.totalPages ||
                        Math.abs(number - page) <= 1,
                    )
                    .map((number, index, visiblePages) => (
                      <div key={number} className="flex items-center gap-2">
                        {index > 0 && number - visiblePages[index - 1] > 1 && (
                          <span className="text-xs text-[#849098]">...</span>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setPage(number);

                            window.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            });
                          }}
                          className={`h-10 w-10 rounded-lg text-xs font-bold transition ${
                            page === number
                              ? "bg-[#172B3A] text-white"
                              : "border border-[#172B3A]/10 bg-white text-[#172B3A] hover:bg-[#D7F36B]"
                          }`}
                        >
                          {number}
                        </button>
                      </div>
                    ))}

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      setPage((previous) =>
                        Math.min(pagination.totalPages, previous + 1),
                      );

                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    className="flex h-10 items-center gap-1 rounded-lg border border-[#172B3A]/10 bg-white px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#D7F36B] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
