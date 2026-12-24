"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  ShoppingBag,
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Store,
  Clock3,
  CircleDollarSign,
  RefreshCw,
  Loader2,
  AlertCircle,
  Truck,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

import {
  getSellerDashboardStats,
  type SellerDashboardStats,
} from "@/services/admin.service";

/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

type SellerRecentOrder = {
  id: string;
  orderNumber: string;
  buyerName: string;
  product: {
    title: string;
    image: string;
  };
  totalAmount: number;
  currency: string;
  status: string;
  createdAt: string;
};

/* -------------------------------------------------------
   QUICK ACTIONS
------------------------------------------------------- */

const quickActions = [
  {
    title: "Add New Product",
    description: "List a product for buyers",
    href: "/dashboard/seller/add-product",
    icon: Plus,
    color: "bg-[#D7F36B]",
  },
  {
    title: "Manage Listings",
    description: "View and manage your products",
    href: "/dashboard/seller/listings",
    icon: Package,
    color: "bg-blue-100",
  },
  {
    title: "Manage Orders",
    description: "Review your customer orders",
    href: "/dashboard/seller/orders",
    icon: ShoppingBag,
    color: "bg-orange-100",
  },
];

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
};

function formatOrderCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return formatCurrency(amount);
  }
}

function formatOrderDate(date: string) {
  if (!date) {
    return "Recently";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getOrderStatusLabel(status: string) {
  const normalizedStatus = status.toUpperCase();

  const labels: Record<string, string> = {
    PLACED: "New Order",
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return labels[normalizedStatus] || normalizedStatus;
}

function getOrderStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "PLACED":
    case "PENDING":
      return "bg-amber-100 text-amber-800";

    case "CONFIRMED":
      return "bg-blue-100 text-blue-800";

    case "SHIPPED":
      return "bg-violet-100 text-violet-800";

    case "DELIVERED":
      return "bg-emerald-100 text-emerald-800";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

/* -------------------------------------------------------
   SELLER DASHBOARD
------------------------------------------------------- */

export default function SellerDashboardPage() {
  const [stats, setStats] = useState<SellerDashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getSellerDashboardStats();

      setStats(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load seller dashboard statistics.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboardStats();
  }, [fetchDashboardStats]);

  // The backend now returns the latest five paid orders.
  const recentOrders = (stats?.recentOrders || []) as SellerRecentOrder[];

  /* -------------------------------------------------------
     STATISTICS
  ------------------------------------------------------- */

  const statCards = [
    {
      title: "Total Listings",
      description: "All your product listings",
      value: stats?.listings.total ?? 0,
      icon: Package,
      iconBg: "bg-[#F6F4EE]",
      iconColor: "text-[#172B3A]",
    },
    {
      title: "Active Listings",
      description: "Your approved products",
      value: stats?.listings.active ?? 0,
      icon: Store,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Pending Listings",
      description: "Waiting for approval",
      value: stats?.listings.pending ?? 0,
      icon: Clock3,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      title: "Sold Listings",
      description: "Successfully sold products",
      value: stats?.listings.sold ?? 0,
      icon: ShoppingBag,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Orders",
      description: "Orders received from buyers",
      value: stats?.orders.total ?? 0,
      icon: ShoppingBag,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Total Revenue",
      description: "Your total sales revenue",
      value: formatCurrency(stats?.orders.revenue ?? 0),
      icon: Wallet,
      iconBg: "bg-[#eff6d9]",
      iconColor: "text-[#60751d]",
    },
    {
      title: "Pending Shipments",
      description: "Orders waiting for shipment",
      value: stats?.orders.pendingShipments ?? 0,
      icon: Truck,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  /* -------------------------------------------------------
     UI
  ------------------------------------------------------- */

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl bg-[#172B3A] p-6 text-white sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#D7F36B]">
            <Store size={14} />
            Seller Workspace
          </div>

          <h2 className="font-heading text-2xl font-bold sm:text-3xl">
            Welcome to Your Store!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
            Manage your product listings, track customer orders, and grow your
            business with ReLoop. Everything you need to manage your store is
            right here.
          </p>

          <Link
            href="/dashboard/seller/add-product"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D7F36B] px-5 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#c8e65d]"
          >
            <Plus size={18} />
            Add Your First Product
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/5" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Store Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              A quick look at your store activity.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboardStats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />

            <h3 className="mt-3 font-semibold text-red-700">
              Unable to Load Dashboard
            </h3>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchDashboardStats}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#29465b]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                    >
                      <Icon size={21} />
                    </div>

                    {loading ? (
                      <Loader2
                        size={20}
                        className="animate-spin text-gray-400"
                      />
                    ) : (
                      <span className="text-xl font-bold text-[#172B3A]">
                        {stat.value}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-semibold text-[#172B3A]">
                    {stat.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h2 className="font-heading text-lg font-bold text-[#172B3A]">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Quickly access your important seller tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.color} text-[#172B3A]`}
                >
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#172B3A]">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {action.description}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#172B3A]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* -------------------------------------------------------
          RECENT ORDERS
      ------------------------------------------------------- */}

      <section className="overflow-hidden rounded-2xl border border-[#eae8df] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae8df] p-5 sm:p-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Recent Orders
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Keep track of your latest customer orders.
            </p>
          </div>

          <Link
            href="/dashboard/seller/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] transition hover:text-[#829c24]"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4 p-5 sm:p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-4">
                <div className="h-14 w-14 shrink-0 rounded-xl bg-[#EAE8DF]" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-4 w-40 max-w-full rounded bg-[#EAE8DF]" />
                  <div className="h-3 w-28 rounded bg-[#EAE8DF]" />
                </div>

                <div className="hidden h-6 w-20 rounded-full bg-[#EAE8DF] sm:block" />

                <div className="h-4 w-20 rounded bg-[#EAE8DF]" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="px-5 py-10 text-center">
            <AlertCircle size={28} className="mx-auto text-red-500" />

            <p className="mt-3 text-sm font-medium text-red-600">
              Unable to load recent orders.
            </p>

            <button
              type="button"
              onClick={fetchDashboardStats}
              className="mt-3 text-sm font-semibold text-[#172B3A] underline underline-offset-4"
            >
              Try Again
            </button>
          </div>
        ) : recentOrders.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EE] text-[#172B3A]">
              <ShoppingBag size={28} />
            </div>

            <h3 className="mt-5 font-semibold text-[#172B3A]">No Orders Yet</h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Your customer orders will appear here once buyers successfully
              purchase your products.
            </p>
          </div>
        ) : (
          /* Recent Orders List */
          <div className="divide-y divide-[#EAE8DF]">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-[#FAFAF7] sm:flex-row sm:items-center sm:p-6"
              >
                {/* Product Image */}
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F6F4EE]">
                    {order.product?.image ? (
                      <Image
                        src={order.product.image}
                        alt={order.product.title || "Product"}
                        fill
                        unoptimized
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <Package size={23} className="text-[#87919A]" />
                    )}
                  </div>

                  {/* Order Information */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#172B3A]">
                      {order.product?.title || "Product"}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      Order #{order.orderNumber || order.id}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      Buyer: {order.buyerName || "ReLoop Buyer"}
                    </p>
                  </div>
                </div>

                {/* Status and Amount */}
                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="space-y-2 sm:text-right">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold ${getOrderStatusStyle(order.status)}`}
                    >
                      {getOrderStatusLabel(order.status)}
                    </span>

                    <div className="flex items-center gap-1.5 text-xs text-gray-500 sm:justify-end">
                      <CalendarDays size={13} />
                      {formatOrderDate(order.createdAt)}
                    </div>
                  </div>

                  <p className="min-w-24 text-base font-bold text-[#172B3A] sm:text-right">
                    {formatOrderCurrency(order.totalAmount, order.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Store Activity and Earnings */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Clock3 size={21} />
            </div>

            <div>
              <h3 className="font-semibold text-[#172B3A]">Store Activity</h3>

              <p className="text-xs text-gray-500">Your latest store updates</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F6F4EE] px-4 py-7 text-center">
            <p className="text-sm text-gray-500">
              Your store activity will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6d9] text-[#60751d]">
              <CircleDollarSign size={21} />
            </div>

            <div>
              <h3 className="font-semibold text-[#172B3A]">
                Earnings Overview
              </h3>

              <p className="text-xs text-gray-500">Track your store earnings</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F6F4EE] px-4 py-7 text-center">
            <p className="text-sm text-gray-500">
              {loading
                ? "Loading earnings..."
                : `Your current revenue is ${formatCurrency(
                    stats?.orders.revenue ?? 0,
                  )}.`}
            </p>
          </div>

          <Link
            href="/dashboard/seller/earnings"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] hover:text-[#829c24]"
          >
            View Earnings
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
