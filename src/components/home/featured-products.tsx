"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  ShoppingBag,
  Star,
  Tag,
} from "lucide-react";

const products = [
  {
    id: "macbook-air-m1",
    name: "MacBook Air M1",
    category: "Electronics",
    price: 48000,
    originalPrice: 62000,
    condition: "Like New",
    rating: "4.9",
    reviews: 24,
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=85",
    seller: "Tech Corner",
    badge: "Popular",
  },
  {
    id: "sony-headphones",
    name: "Sony Wireless Headphones",
    category: "Electronics",
    price: 4500,
    originalPrice: 6000,
    condition: "Excellent",
    rating: "4.8",
    reviews: 18,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85",
    seller: "Sound House",
    badge: "Great Deal",
  },
  {
    id: "classic-sneakers",
    name: "Classic White Sneakers",
    category: "Fashion",
    price: 2200,
    originalPrice: 3200,
    condition: "Good",
    rating: "4.7",
    reviews: 12,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
    seller: "Style Avenue",
    badge: "Trending",
  },
  {
    id: "classic-watch",
    name: "Classic Wrist Watch",
    category: "Accessories",
    price: 3000,
    originalPrice: 4200,
    condition: "Like New",
    rating: "4.9",
    reviews: 16,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",
    seller: "Time Gallery",
    badge: "Popular",
  },
];

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

export default function FeaturedProducts() {
  const [wishlist, setWishlist] = useState<string[]>([]);

  function toggleWishlist(id: string) {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  return (
    <section className="w-full bg-white py-16 sm:py-20">
      {/* Common Container */}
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

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {products.map((product, index) => {
            const isWishlisted = wishlist.includes(product.id);

            const discount = Math.round(
              ((product.originalPrice - product.price) /
                product.originalPrice) *
                100,
            );

            return (
              <motion.div
                key={product.id}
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
                    href={`/products?search=${encodeURIComponent(product.name)}`}
                    aria-label={`View ${product.name}`}
                    className="absolute inset-0 z-0"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </Link>

                  {/* Product Badge */}
                  <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#D7F36B] px-2.5 py-1 text-[9px] font-bold text-[#172B3A] sm:text-[10px]">
                    {product.badge}
                  </span>

                  {/* Discount */}
                  <span className="absolute bottom-2.5 left-2.5 z-10 rounded-md bg-[#E47B5D] px-2 py-1 text-[9px] font-bold text-white">
                    {discount}% OFF
                  </span>

                  {/* Wishlist */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={
                      isWishlisted
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    aria-pressed={isWishlisted}
                    className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-md transition ${
                      isWishlisted
                        ? "bg-[#E47B5D] text-white"
                        : "bg-white/90 text-[#172B3A] hover:bg-[#D7F36B]"
                    }`}
                  >
                    <Heart
                      size={16}
                      fill={isWishlisted ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-3 sm:p-4">
                  {/* Category */}
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E47B5D]">
                    {product.category}
                  </p>

                  {/* Product Name */}
                  <Link
                    href={`/products?search=${encodeURIComponent(product.name)}`}
                  >
                    <h3 className="mt-1.5 line-clamp-1 font-heading text-sm font-bold text-[#172B3A] transition hover:text-[#E47B5D] sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Rating */}
                  <div className="mt-2 flex items-center gap-1">
                    <Star size={12} fill="#E7A93B" className="text-[#E7A93B]" />

                    <span className="text-[10px] font-bold text-[#172B3A]">
                      {product.rating}
                    </span>

                    <span className="text-[10px] text-[#849098]">
                      ({product.reviews} reviews)
                    </span>
                  </div>

                  {/* Condition */}
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-1">
                    <Tag size={11} className="text-[#64717A]" />
                    <span className="text-[10px] font-medium text-[#64717A]">
                      {product.condition}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-bold text-[#172B3A] sm:text-base">
                      {formatPrice(product.price)}
                    </span>

                    <span className="text-[10px] text-[#849098] line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  </div>

                  {/* Seller */}
                  <p className="mt-2 truncate text-[10px] text-[#849098]">
                    Sold by {product.seller}
                  </p>

                  {/* View Product */}
                  <Link
                    href={`/products?search=${encodeURIComponent(product.name)}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#172B3A] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    View Product
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
