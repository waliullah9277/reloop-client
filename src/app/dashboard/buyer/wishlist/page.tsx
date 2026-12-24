"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  MapPin,
  Tag,
  LoaderCircle,
  PackageOpen,
} from "lucide-react";

import { useWishlist } from "@/components/wishlist/wishlist-provider";

function formatPrice(price: number, currency: string) {
  const amount = Number(price || 0).toLocaleString("en-BD");

  if (currency === "BDT") {
    return `৳ ${amount}`;
  }

  return `${currency || "BDT"} ${amount}`;
}

function formatCondition(condition: string) {
  const labels: Record<string, string> = {
    NEW: "Brand New",
    LIKE_NEW: "Like New",
    GOOD: "Good",
    FAIR: "Fair",
  };

  return labels[condition] || condition;
}

export default function BuyerWishlistPage() {
  const { wishlistItems, isLoading, error, isPending, toggleWishlist } =
    useWishlist();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-7 w-48 rounded-lg bg-[#E2E0D8]" />
          <div className="mt-2 h-4 w-72 max-w-full rounded bg-[#E2E0D8]" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white"
            >
              <div className="aspect-[4/3] animate-pulse bg-[#E2E0D8]" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#E2E0D8]" />
                <div className="h-5 w-1/3 animate-pulse rounded bg-[#E2E0D8]" />
                <div className="h-9 animate-pulse rounded-lg bg-[#E2E0D8]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && wishlistItems.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#E2E0D8] bg-white px-5 text-center">
        <PackageOpen size={42} className="text-[#E47B5D]" />

        <h2 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Unable to load wishlist
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#65717A]">
          {error}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E47B5D]/10 text-[#E47B5D]">
              <Heart size={20} />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
              Saved for Later
            </span>
          </div>

          <h1 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            My Wishlist
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            Keep your favourite finds together and come back when you are ready.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 py-3">
          <Heart size={17} className="text-[#E47B5D]" />

          <span className="text-sm font-bold text-[#172B3A]">
            {wishlistItems.length}
          </span>

          <span className="text-xs text-[#65717A]">
            {wishlistItems.length === 1 ? "Saved item" : "Saved items"}
          </span>
        </div>
      </section>

      {/* Empty state */}
      {wishlistItems.length === 0 ? (
        <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D7D4C9] bg-white px-5 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F6F4EE]">
            <Heart size={34} className="text-[#E47B5D]" />
          </div>

          <h2 className="mt-6 font-heading text-xl font-bold text-[#172B3A]">
            Your wishlist is empty
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#65717A]">
            Found something you like? Save it to your wishlist and find it here
            whenever you need it.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
          >
            <ShoppingBag size={17} />
            Explore Products
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {wishlistItems.map((item) => {
            const image =
              item.images?.[0]?.displayUrl || item.images?.[0]?.url || "";

            const pending = isPending(item.id);

            return (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F6F4EE]">
                  <Link
                    href={`/products/${item.id}`}
                    className="absolute inset-0"
                    aria-label={`View ${item.title}`}
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ShoppingBag size={38} className="text-[#A0A9AE]" />
                      </div>
                    )}
                  </Link>

                  <span className="absolute left-3 top-3 rounded-full bg-[#D7F36B] px-3 py-1.5 text-[10px] font-bold text-[#172B3A]">
                    SAVED
                  </span>

                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => void toggleWishlist(item.id)}
                    aria-label={`Remove ${item.title} from wishlist`}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#E47B5D] shadow-md transition hover:bg-[#E47B5D] hover:text-white disabled:opacity-50"
                  >
                    {pending ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>

                {/* Details */}
                <div className="p-4">
                  <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#E47B5D]">
                    {item.categoryName}
                  </p>

                  <Link href={`/products/${item.id}`}>
                    <h2 className="mt-1.5 line-clamp-2 min-h-10 font-heading text-base font-bold text-[#172B3A] transition hover:text-[#E47B5D]">
                      {item.title}
                    </h2>
                  </Link>

                  <p className="mt-3 text-lg font-bold text-[#172B3A]">
                    {formatPrice(item.price, item.currency)}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F4EE] px-2.5 py-1.5 text-[10px] font-semibold text-[#65717A]">
                      <Tag size={11} />
                      {formatCondition(item.condition)}
                    </span>

                    {item.location && (
                      <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-[#F6F4EE] px-2.5 py-1.5 text-[10px] text-[#65717A]">
                        <MapPin size={11} className="shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-3 truncate text-xs text-[#899198]">
                    Sold by{" "}
                    {item.seller?.businessName ||
                      item.seller?.name ||
                      "ReLoop Seller"}
                  </p>

                  <Link
                    href={`/products/${item.id}`}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#172B3A] text-xs font-bold text-white transition hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    View Product
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
