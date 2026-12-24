"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowUpRight,
  ShoppingBag,
  Heart,
  PackageCheck,
  Star,
  Search,
  Clock3,
  ChevronRight,
  Sparkles,
  RefreshCw,
  MessageSquareText,
  Wallet,
} from "lucide-react";

import {
  getBuyerDashboardOverview,
  type BuyerDashboardOverview,
} from "@/services/order.service";

function formatCurrency(amount: number, currency = "BDT") {
  const value = Number(amount || 0);

  if (currency.toUpperCase() === "BDT") {
    return `৳${value.toLocaleString("en-BD", {
      maximumFractionDigits: 0,
    })}`;
  }

  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("en-BD")}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700";

    case "CANCELLED":
      return "bg-rose-50 text-rose-700";

    case "CONFIRMED":
    case "PLACED":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

const quickActions = [
  {
    title: "Explore Products",
    description: "Find something worth keeping.",
    href: "/products",
    icon: Search,
  },
  {
    title: "My Orders",
    description: "Track your purchases.",
    href: "/dashboard/buyer/orders",
    icon: ShoppingBag,
  },
  {
    title: "My Reviews",
    description: "See your submitted reviews.",
    href: "/dashboard/buyer/reviews",
    icon: Star,
  },
];

function BuyerDashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-64 rounded-3xl bg-[#172B3A]/10" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-white" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="h-96 rounded-2xl bg-white" />
        <div className="h-96 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

export default function BuyerDashboardPage() {
  const [overview, setOverview] = useState<
    BuyerDashboardOverview["data"] | null
  >(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBuyerDashboardOverview();

      setOverview(response.data);
    } catch (err) {
      console.error("Buyer dashboard loading error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading) {
    return <BuyerDashboardSkeleton />;
  }

  if (error || !overview) {
    return (
      <section className="rounded-3xl border border-[#E2E0D8] bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <RefreshCw size={24} />
        </div>

        <h2 className="mt-5 font-heading text-xl font-bold text-[#172B3A]">
          Could not load your dashboard
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#65717A]">
          {error || "Something went wrong while loading your account data."}
        </p>

        <button
          type="button"
          onClick={() => void loadOverview()}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F50]"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </section>
    );
  }

  const { buyer, stats, recentOrders, recentReviews } = overview;

  const statCards = [
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-BD"),
      note: `${stats.activeOrders} currently active`,
      icon: ShoppingBag,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
    },
    {
      label: "Total Amount Spent",
      value: formatCurrency(stats.totalSpent),
      note: "Across successful payments",
      icon: Wallet,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
    },
    {
      label: "Wishlist Items",
      value: stats.wishlistCount.toLocaleString("en-BD"),
      note: "Items saved for later",
      icon: Heart,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
    },
    {
      label: "Reviews Submitted",
      value: stats.totalReviews.toLocaleString("en-BD"),
      note: "Your marketplace feedback",
      icon: Star,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}

      <section className="relative overflow-hidden rounded-3xl bg-[#172B3A] p-6 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#D7F36B]/10 blur-2xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#D7F36B]">
            <Sparkles size={14} />
            YOUR RELOOP SPACE
          </div>

          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, {buyer.name}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-7 text-white/70 sm:text-base">
            Good to see you again. Discover great finds, keep track of your
            orders, and make every purchase count.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D7F36B] px-5 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-white"
          >
            Explore marketplace
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Statistics */}

      <section>
        <div className="mb-5">
          <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
            Your activity
          </h2>

          <p className="mt-1 text-sm text-[#65717A]">
            A live overview of your ReLoop marketplace activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E2E0D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#65717A]">
                    {stat.label}
                  </span>

                  <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                    <Icon size={19} className={stat.iconColor} />
                  </div>
                </div>

                <p className="mt-5 break-words font-heading text-3xl font-bold text-[#172B3A]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#899198]">{stat.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Order and Review Sections */}

      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        {/* Recent Orders */}

        <section className="min-w-0 rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
                Recent Orders
              </h2>

              <p className="mt-1 text-sm text-[#65717A]">
                Your latest successfully paid purchases.
              </p>
            </div>

            <Link
              href="/dashboard/buyer/orders"
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#172B3A] hover:text-[#72958B]"
            >
              View all
              <ChevronRight size={16} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E0D8] px-5 text-center">
              <ShoppingBag size={32} className="text-[#A0A9AE]" />

              <h3 className="mt-4 text-sm font-semibold text-[#172B3A]">
                No orders yet
              </h3>

              <p className="mt-1 max-w-xs text-xs leading-5 text-[#899198]">
                Your successful purchases will appear here.
              </p>

              <Link
                href="/products"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Explore Products
                <ArrowUpRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/buyer/orders/${order.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-[#EEECE5] p-3 transition hover:border-[#D7F36B] hover:bg-[#FAFBEF] sm:flex-row sm:items-center"
                >
                  {order.product.image ? (
                    <img
                      src={order.product.image}
                      alt={order.product.title}
                      className="h-16 w-16 rounded-lg bg-[#F6F4EE] object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#899198]">
                      <ShoppingBag size={23} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-[#172B3A]">
                      {order.product.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-[#899198]">
                      {order.product.categoryName} · {order.orderNumber}
                    </p>

                    <p className="mt-1 text-xs text-[#65717A]">
                      <Clock3 className="mr-1 inline" size={12} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <p className="text-sm font-bold text-[#172B3A]">
                      {formatCurrency(order.totalAmount, order.currency)}
                    </p>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        order.status,
                      )}`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Link
            href="/dashboard/buyer/orders"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE]"
          >
            See all orders
            <ArrowUpRight size={16} />
          </Link>
        </section>

        {/* Recent Reviews and Quick Actions */}

        <div className="space-y-6">
          <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
                  Recent Reviews
                </h2>

                <p className="mt-1 text-sm text-[#65717A]">
                  Your latest feedback.
                </p>
              </div>

              <MessageSquareText size={21} className="text-[#65717A]" />
            </div>

            {recentReviews.length === 0 ? (
              <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E0D8] px-4 text-center">
                <Star size={27} className="text-[#A0A9AE]" />

                <p className="mt-3 text-sm font-semibold text-[#172B3A]">
                  No reviews yet
                </p>

                <p className="mt-1 text-xs text-[#899198]">
                  Reviews you submit will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-[#EEECE5] p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 text-sm font-semibold text-[#172B3A]">
                        {review.listingTitle}
                      </h3>

                      <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600">
                        <Star size={13} fill="currentColor" />
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-3 text-xs leading-5 text-[#65717A]">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-[11px] text-[#899198]">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <Link
              href="/dashboard/buyer/reviews"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE]"
            >
              View all reviews
              <ArrowUpRight size={16} />
            </Link>
          </section>

          {/* Quick Actions */}

          <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
                Quick Actions
              </h2>

              <p className="mt-1 text-sm text-[#65717A]">
                Where would you like to go?
              </p>
            </div>

            <div className="space-y-3">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group flex items-center gap-3 rounded-xl border border-[#EEECE5] p-3 transition hover:border-[#D7F36B] hover:bg-[#FAFBEF]"
                  >
                    <div className="rounded-xl bg-[#F6F4EE] p-3 text-[#172B3A] transition group-hover:bg-[#D7F36B]">
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-[#172B3A]">
                        {action.title}
                      </h3>

                      <p className="mt-1 text-xs text-[#899198]">
                        {action.description}
                      </p>
                    </div>

                    <ChevronRight
                      size={17}
                      className="text-[#899198] transition group-hover:translate-x-1"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Completed order note */}

      <section className="flex flex-col gap-4 rounded-2xl bg-[#D7F36B]/20 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[#D7F36B] p-3 text-[#172B3A]">
            <PackageCheck size={20} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172B3A]">
              {stats.completedOrders} completed orders
            </h3>

            <p className="mt-1 text-xs leading-5 text-[#65717A]">
              Thank you for giving pre-loved products another chance.
            </p>
          </div>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#172B3A] hover:underline"
        >
          Find your next product
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
