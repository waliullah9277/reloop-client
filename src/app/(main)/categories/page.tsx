"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Shapes,
  Search,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  PackageSearch,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  getActiveCategories,
  type PublicCategory,
} from "@/services/admin.service";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH ACTIVE CATEGORIES
  // ==========================================

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getActiveCategories();
      setCategories(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load categories.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  // ==========================================
  // SEARCH FILTER
  // ==========================================

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return categories;
    }

    return categories.filter((category) => {
      const name = category.name?.toLowerCase() || "";
      const description = category.description?.toLowerCase() || "";

      return name.includes(query) || description.includes(query);
    });
  }, [categories, search]);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      {/* =====================================
          HERO SECTION
      ====================================== */}

      <section className="relative overflow-hidden bg-[#172B3A] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#D7F36B]/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#E47B5D]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.15em] text-[#D7F36B]">
              <Shapes size={15} />
              Explore Collections
            </div>

            <h1 className="font-heading text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              Find what you need,
              <span className="block text-[#D7F36B]">
                category by category.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Explore ReLoop collections and discover quality pre-loved products
              across different categories. Find something useful and give great
              items a second life.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#D7F36B] px-5 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-[#c4e653]"
              >
                Browse all products
                <ArrowUpRight size={16} />
              </Link>

              <span className="text-xs text-white/55">
                {loading
                  ? "Loading collections..."
                  : `${categories.length} active ${
                      categories.length === 1 ? "category" : "categories"
                    }`}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================
          CATEGORY CONTENT
      ====================================== */}

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* SECTION HEADER */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#E47B5D]">
              <Shapes size={16} />

              <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                ReLoop Collections
              </span>
            </div>

            <h2 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
              Explore All Categories
            </h2>

            <p className="mt-2 text-sm text-[#64717A]">
              Choose a collection to discover matching products.
            </p>
          </div>

          <div className="text-sm font-semibold text-[#64717A]">
            {loading
              ? "Loading..."
              : `${filteredCategories.length} categories found`}
          </div>
        </div>

        {/* SEARCH */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full max-w-xl">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#849098]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              className="h-12 w-full rounded-xl border border-[#172B3A]/10 bg-white pl-12 pr-11 text-sm text-[#172B3A] outline-none transition placeholder:text-[#9AA3A9] focus:border-[#172B3A]/40 focus:ring-2 focus:ring-[#D7F36B]/40"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear category search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#849098] transition hover:bg-[#F6F4EE] hover:text-[#172B3A]"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <Link
            href="/products"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#172B3A]/10 bg-white px-5 text-sm font-semibold text-[#172B3A] transition hover:border-[#D7F36B] hover:bg-[#D7F36B]"
          >
            Browse Products
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* =====================================
            LOADING STATE
        ====================================== */}

        {loading && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-[#172B3A]/5 bg-white p-3"
              >
                <div className="aspect-[4/3] rounded-xl bg-[#EAE8E0]" />

                <div className="px-1 pb-2 pt-4">
                  <div className="h-4 w-3/4 rounded bg-[#EAE8E0]" />

                  <div className="mt-3 h-3 w-full rounded bg-[#EAE8E0]" />

                  <div className="mt-2 h-3 w-2/3 rounded bg-[#EAE8E0]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* =====================================
            ERROR STATE
        ====================================== */}

        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-[#E47B5D]/20 bg-white px-5 py-12 text-center">
            <PackageSearch size={34} className="mx-auto text-[#E47B5D]" />

            <h3 className="mt-4 font-heading text-lg font-bold text-[#172B3A]">
              Unable to Load Categories
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#849098]">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void fetchCategories()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#294456]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* =====================================
            EMPTY STATE
        ====================================== */}

        {!loading && !error && filteredCategories.length === 0 && (
          <div className="mt-10 rounded-2xl border border-[#172B3A]/5 bg-white px-5 py-14 text-center">
            <Shapes size={36} className="mx-auto text-[#E47B5D]" />

            <h3 className="mt-4 font-heading text-lg font-bold text-[#172B3A]">
              {search ? "No Matching Categories" : "No Categories Available"}
            </h3>

            <p className="mt-2 text-sm text-[#849098]">
              {search
                ? "Try another category name or description."
                : "New collections will appear here when available."}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 text-sm font-bold text-[#172B3A] underline underline-offset-4 hover:text-[#E47B5D]"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* =====================================
            CATEGORY GRID
        ====================================== */}

        {!loading && !error && filteredCategories.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {filteredCategories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index, 8) * 0.035,
                }}
              >
                <Link
                  href={`/products?category=${encodeURIComponent(
                    category.slug,
                  )}`}
                  className="group block h-full overflow-hidden rounded-2xl border border-[#172B3A]/5 bg-white p-2.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D7F36B] hover:shadow-lg sm:p-3"
                >
                  {/* Category Image */}
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EAE8E0]">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Shapes size={38} className="text-[#849098]" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/35 via-transparent to-transparent opacity-60 transition group-hover:opacity-100" />

                    <div className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#D7F36B] text-[#172B3A] opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100">
                      <ArrowRight size={16} />
                    </div>
                  </div>

                  {/* Category Information */}
                  <div className="px-1 pb-1 pt-4">
                    <h3 className="truncate font-heading text-sm font-bold text-[#172B3A] sm:text-base">
                      {category.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-5 text-[#849098]">
                      {category.description || "Explore this collection."}
                    </p>

                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#172B3A] transition group-hover:text-[#E47B5D]">
                      Explore category
                      <ArrowRight
                        size={13}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* =====================================
          BOTTOM CTA
      ====================================== */}

      <section className="px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 rounded-2xl bg-[#D7F36B] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#172B3A] sm:text-2xl">
              Ready to find your next favorite item?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#172B3A]/70">
              Explore all available products and discover great finds on ReLoop.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#294456]"
          >
            Explore Products
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
