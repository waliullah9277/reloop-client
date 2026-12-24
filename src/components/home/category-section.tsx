"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Shapes,
} from "lucide-react";

import {
  getActiveCategories,
  type PublicCategory,
} from "@/services/admin.service";

export default function CategorySection() {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const carouselRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // FETCH CATEGORIES
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getActiveCategories();

        if (isMounted) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);

        if (isMounted) {
          setError("Unable to load categories. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // CAROUSEL SCROLL
  // ==========================================

  const scrollCarousel = (direction: "left" | "right") => {
    if (!carouselRef.current) return;

    const container = carouselRef.current;

    const firstCard = container.querySelector<HTMLElement>(
      "[data-category-card]",
    );

    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = 16;

    container.scrollBy({
      left: direction === "right" ? cardWidth + gap : -(cardWidth + gap),
      behavior: "smooth",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section
      id="categories"
      className="w-full scroll-mt-[76px] bg-[#F6F4EE] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADING */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="mb-3 flex items-center gap-2"
            >
              <Shapes size={16} className="text-[#E47B5D]" />

              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
                Explore Collections
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="font-heading text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl lg:text-4xl"
            >
              Explore by <span className="text-[#E47B5D]">Category.</span>
            </motion.h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-[#64717A]">
              Find something special from our curated collections.
            </p>
          </div>

          {/* VIEW ALL */}
          <Link
            href="/categories"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold text-[#172B3A] transition hover:text-[#E47B5D]"
          >
            View All
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>
        </div>

        {/* =====================================
            CATEGORY CAROUSEL
        ====================================== */}

        <div className="relative">
          {/* CAROUSEL CONTROLS */}
          {!loading && categories.length > 3 && (
            <div className="mb-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                aria-label="Previous categories"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#172B3A]/10 bg-white text-[#172B3A] transition hover:border-[#D7F36B] hover:bg-[#D7F36B]"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                aria-label="Next categories"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#172B3A]/10 bg-white text-[#172B3A] transition hover:border-[#D7F36B] hover:bg-[#D7F36B]"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-6 lg:gap-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-xl border border-[#172B3A]/5 bg-white p-2.5 sm:p-3"
                >
                  <div className="aspect-square rounded-lg bg-[#EAE8E0]" />

                  <div className="px-1 pb-1 pt-3">
                    <div className="h-3 w-3/4 rounded bg-[#EAE8E0]" />

                    <div className="mt-2 h-2 w-1/2 rounded bg-[#EAE8E0]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERROR STATE */}
          {!loading && error && (
            <div className="rounded-xl border border-[#E47B5D]/20 bg-white px-5 py-8 text-center">
              <p className="text-sm font-medium text-[#E47B5D]">{error}</p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && categories.length === 0 && (
            <div className="rounded-xl border border-[#172B3A]/5 bg-white px-5 py-10 text-center">
              <Shapes size={30} className="mx-auto mb-3 text-[#E47B5D]" />

              <h3 className="font-heading text-base font-bold text-[#172B3A]">
                No Categories Available
              </h3>

              <p className="mt-2 text-sm text-[#849098]">
                New collections will appear here when available.
              </p>
            </div>
          )}

          {/* CATEGORY CARDS */}
          {!loading && !error && categories.length > 0 && (
            <div
              ref={carouselRef}
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-4"
            >
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  data-category-card
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: index < 6 ? index * 0.05 : 0,
                  }}
                  className="w-[calc((100%-1.5rem)/3)] shrink-0 snap-start lg:w-[calc((100%-5rem)/6)]"
                >
                  <Link
                    href={`/products?category=${encodeURIComponent(
                      category.slug,
                    )}`}
                    className="group block h-full overflow-hidden rounded-xl border border-[#172B3A]/5 bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D7F36B] hover:shadow-lg sm:p-3"
                  >
                    {/* CATEGORY IMAGE */}
                    <div className="relative aspect-square overflow-hidden rounded-lg bg-[#EAE8E0]">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Shapes size={32} className="text-[#849098]" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />

                      <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#172B3A] opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
                        <ArrowRight size={14} />
                      </div>
                    </div>

                    {/* CATEGORY INFORMATION */}
                    <div className="px-1 pb-1 pt-3">
                      <h3 className="truncate font-heading text-sm font-bold text-[#172B3A] sm:text-[15px]">
                        {category.name}
                      </h3>

                      <p className="mt-1 truncate text-[10px] text-[#849098] sm:text-[11px]">
                        {category.description || "Explore collection"}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
