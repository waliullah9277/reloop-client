"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Package,
  ShoppingBag,
  Tag,
  RefreshCw,
} from "lucide-react";

import { getFeaturedPublicListings } from "@/services/listing.service";
import type {
  PublicListing,
  ListingCondition,
} from "@/services/listing.service";

import WishlistButton from "@/components/wishlist/wishlist-button";

function formatPrice(price: number, currency = "BDT") {
  if (currency === "BDT") {
    return `৳ ${Number(price || 0).toLocaleString("en-BD")}`;
  }

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price || 0);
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

/* -------------------------------------------------------
   LOADING SKELETON
------------------------------------------------------- */

function FeaturedProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#172B3A]/10 bg-[#F6F4EE]">
      <div className="aspect-[4/3] animate-pulse bg-[#E6E5DE]" />

      <div className="space-y-3 p-3 sm:p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#E6E5DE]" />

        <div className="h-5 w-4/5 animate-pulse rounded bg-[#E6E5DE]" />

        <div className="h-3 w-2/3 animate-pulse rounded bg-[#E6E5DE]" />

        <div className="h-8 w-1/2 animate-pulse rounded bg-[#E6E5DE]" />

        <div className="h-9 w-full animate-pulse rounded-lg bg-[#E6E5DE]" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   FEATURED PRODUCT CARD
------------------------------------------------------- */

function FeaturedProductCard({
  product,
  index,
}: {
  product: PublicListing;
  index: number;
}) {
  const image =
    product.images?.[0]?.displayUrl || product.images?.[0]?.url || "";

  const sellerName =
    product.seller?.businessName || product.seller?.name || "Verified Seller";

  const isSold = product.availability === "SOLD";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: index * 0.08,
      }}
      className="group min-w-0 overflow-hidden rounded-xl border border-[#172B3A]/10 bg-[#F6F4EE] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE8E0]">
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          aria-label={`View ${product.title}`}
          className="absolute inset-0"
        >
          {image ? (
            <img
              src={image}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package size={42} className="text-[#A0A9AE]" />
            </div>
          )}
        </Link>

        {/* Listing Status */}
        <span
          className={`absolute left-2.5 top-2.5 z-10 rounded-full px-2.5 py-1 text-[9px] font-bold sm:text-[10px] ${
            isSold
              ? "bg-[#E47B5D] text-white"
              : product.isFeatured
                ? "bg-[#D7F36B] text-[#172B3A]"
                : "bg-white text-[#172B3A]"
          }`}
        >
          {isSold ? "SOLD" : product.isFeatured ? "Featured" : "Approved"}
        </span>

        {/* Wishlist */}
        <WishlistButton listingId={product.id} disabled={isSold} />
      </div>

      {/* Product Details */}
      <div className="flex min-h-[255px] flex-col p-3 sm:p-4">
        {/* Category */}
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E47B5D]">
          {product.categoryName || "Marketplace"}
        </p>

        {/* Product Name */}
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          className="mt-1.5"
        >
          <h3 className="line-clamp-1 font-heading text-sm font-bold text-[#172B3A] transition hover:text-[#E47B5D] sm:text-base">
            {product.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-2 line-clamp-2 min-h-[36px] text-[10px] leading-[18px] text-[#849098] sm:text-xs">
          {product.description || "Discover this product on ReLoop."}
        </p>

        {/* Condition */}
        <div className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md bg-white px-2 py-1">
          <Tag size={11} className="text-[#64717A]" />

          <span className="text-[10px] font-medium text-[#64717A]">
            {formatCondition(product.condition)}
          </span>
        </div>

        {/* Price */}
        <div className="mt-3">
          <span className="text-sm font-bold text-[#172B3A] sm:text-base">
            {formatPrice(product.price, product.currency)}
          </span>
        </div>

        {/* Seller and Location */}
        <div className="mt-2 space-y-1">
          <p className="truncate text-[10px] text-[#849098]">
            Sold by {sellerName}
          </p>

          {product.location && (
            <p className="flex items-center gap-1 truncate text-[10px] text-[#849098]">
              <MapPin size={11} className="shrink-0" />
              {product.location}
            </p>
          )}
        </div>

        {/* View Product */}
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-[#172B3A] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
        >
          {isSold ? "View Details" : "View Product"}
          <ArrowRight size={14} />
        </Link>
      </div>
    </motion.article>
  );
}

/* -------------------------------------------------------
   FEATURED PRODUCTS SECTION
------------------------------------------------------- */

export default function FeaturedProducts() {
  const [products, setProducts] = useState<PublicListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeaturedProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getFeaturedPublicListings(4);

      setProducts(result);
    } catch (error) {
      console.error("Failed to load featured products:", error);

      setProducts([]);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load featured products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  return (
    <section className="w-full bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-11 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <ShoppingBag size={16} className="text-[#E47B5D]" />

              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
                Handpicked For You
              </span>
            </div>

            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl lg:text-4xl">
              Featured <span className="text-[#E47B5D]">Products.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#64717A]">
              Discover amazing pre-loved products at prices you will love.
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold text-[#172B3A] transition hover:text-[#E47B5D]"
          >
            Explore All Products
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <FeaturedProductSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#E5E5DC] bg-[#F6F4EE] px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#E47B5D]">
              <RefreshCw size={23} />
            </div>

            <h3 className="mt-4 text-base font-bold text-[#172B3A]">
              Could not load products
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#849098]">{error}</p>

            <button
              type="button"
              onClick={() => void fetchFeaturedProducts()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#294456]"
            >
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#E5E5DC] bg-[#F6F4EE] px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#87916E]">
              <Package size={25} />
            </div>

            <h3 className="mt-4 text-base font-bold text-[#172B3A]">
              No products available yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#849098]">
              Approved products will appear here once sellers start listing
              their items.
            </p>

            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#294456]"
            >
              Browse Marketplace
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Dynamic Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {products.map((product, index) => (
              <FeaturedProductCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
