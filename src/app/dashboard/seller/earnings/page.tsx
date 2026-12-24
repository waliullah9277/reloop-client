"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Wallet,
  TrendingUp,
  ShoppingBag,
  ChartNoAxesCombined,
  Package,
  RefreshCw,
  CalendarDays,
  ArrowUpRight,
  Loader2,
  BadgeCheck,
  Clock3,
  Truck,
  CheckCircle2,
  BarChart3,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  getSellerEarningsOverview,
  type SellerEarningsOverview,
  type SellerOrderStatusBreakdown,
} from "@/services/seller-earnings.service";

// ==========================================
// HELPERS
// ==========================================

function formatCurrency(amount: number, currency = "BDT") {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `${currency.toUpperCase()} ${(amount || 0).toLocaleString()}`;
  }
}

function formatDate(value: string) {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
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

function getStatusIcon(status: string) {
  switch (status.toUpperCase()) {
    case "DELIVERED":
      return CheckCircle2;

    case "SHIPPED":
      return Truck;

    case "CONFIRMED":
      return BadgeCheck;

    case "PLACED":
    case "PENDING":
      return Clock3;

    default:
      return Package;
  }
}

function getStatusDescription(status: string) {
  const descriptions: Record<string, string> = {
    PLACED: "New orders received",
    CONFIRMED: "Orders confirmed",
    SHIPPED: "Orders shipped to buyers",
    DELIVERED: "Orders successfully delivered",
    CANCELLED: "Cancelled orders",
  };

  return descriptions[status.toUpperCase()] || "Order activity";
}

// ==========================================
// STATUS BREAKDOWN
// ==========================================

function StatusBreakdown({ items }: { items: SellerOrderStatusBreakdown[] }) {
  const total = items.reduce((sum, item) => sum + item.total, 0);

  const styles: Record<string, string> = {
    PLACED: "bg-amber-400",
    CONFIRMED: "bg-blue-500",
    SHIPPED: "bg-violet-500",
    DELIVERED: "bg-emerald-500",
    CANCELLED: "bg-red-400",
  };

  if (items.length === 0 || total === 0) {
    return (
      <div className="rounded-xl bg-[#F6F4EE] px-4 py-8 text-center">
        <BarChart3 size={30} className="mx-auto text-[#A5ADB2]" />

        <p className="mt-3 text-sm text-gray-500">
          No order activity available yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex h-3 overflow-hidden rounded-full bg-gray-100">
        {items.map((item) => (
          <div
            key={item.status}
            className={styles[item.status.toUpperCase()] || "bg-gray-400"}
            style={{
              width: `${(item.total / total) * 100}%`,
            }}
            title={`${item.status}: ${item.total}`}
          />
        ))}
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const Icon = getStatusIcon(item.status);

          return (
            <div
              key={item.status}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    styles[item.status.toUpperCase()] || "bg-gray-400"
                  } bg-opacity-10`}
                >
                  <Icon size={17} className="text-[#172B3A]" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172B3A]">
                    {item.status}
                  </p>

                  <p className="text-xs text-gray-400">
                    {getStatusDescription(item.status)}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-[#172B3A]">{item.total}</p>

                <p className="text-xs text-gray-400">
                  {((item.total / total) * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// MONTHLY REVENUE CHART
// ==========================================

function MonthlyRevenueChart({
  data,
  currency,
}: {
  data: SellerEarningsOverview["earnings"]["monthlyTrend"];
  currency: string;
}) {
  const maxRevenue = Math.max(...data.map((item) => item.revenue), 0);

  const hasRevenue = maxRevenue > 0;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#172B3A]">
            Revenue Performance
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Your monthly sales performance for the last six months.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-[#F0F6DF] px-3 py-1.5 text-xs font-semibold text-[#657A22]">
          <TrendingUp size={14} />
          Last 6 months
        </span>
      </div>

      {!hasRevenue ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-[#F6F4EE] text-center">
          <ChartNoAxesCombined size={34} className="text-gray-300" />

          <p className="mt-3 text-sm font-semibold text-[#172B3A]">
            No revenue data yet
          </p>

          <p className="mt-1 max-w-xs text-xs leading-5 text-gray-500">
            Your revenue chart will appear here after customers complete
            successful purchases.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex h-[280px] min-w-[500px] gap-3 border-b border-l border-[#E9EAE2] px-4 pb-0 pt-4 sm:gap-5">
            {data.map((item) => {
              const percentage =
                maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;

              return (
                <div
                  key={item.period}
                  className="flex min-w-0 flex-1 flex-col justify-end"
                >
                  <div className="mb-2 min-h-9 text-center">
                    {item.revenue > 0 && (
                      <span className="text-[10px] font-semibold text-[#172B3A]">
                        {formatCurrency(item.revenue, currency)}
                      </span>
                    )}
                  </div>

                  <div className="flex h-[190px] items-end justify-center">
                    <div
                      title={`${item.label}: ${formatCurrency(
                        item.revenue,
                        currency,
                      )}`}
                      className="w-full max-w-[54px] rounded-t-lg bg-[#D7F36B] transition-all duration-300 hover:bg-[#bddb4c]"
                      style={{
                        height:
                          percentage > 0
                            ? `${Math.max(percentage, 3)}%`
                            : "3px",
                      }}
                    />
                  </div>

                  <div className="mt-3 border-t border-[#E9EAE2] py-3 text-center">
                    <p className="text-xs font-bold text-[#172B3A]">
                      {item.label}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {item.orders} sales
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUMMARY CARD
// ==========================================

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#87919A]">{title}</p>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-5 break-words text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

// ==========================================
// SELLER EARNINGS PAGE
// ==========================================

export default function SellerEarningsPage() {
  const [stats, setStats] = useState<SellerEarningsOverview | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEarnings = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const result = await getSellerEarningsOverview();

      setStats(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load earnings information.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchEarnings();
  }, [fetchEarnings]);

  const earnings = stats?.earnings;

  const currency = earnings?.currency || "BDT";

  const averageOrderValue = useMemo(() => {
    if (!earnings?.lifetimeOrders) {
      return 0;
    }

    return earnings.lifetimeRevenue / earnings.lifetimeOrders;
  }, [earnings]);

  const summaryCards = [
    {
      title: "Lifetime Revenue",
      value: formatCurrency(earnings?.lifetimeRevenue ?? 0, currency),
      description: "Total successful non-cancelled sales",
      icon: Wallet,
      iconBg: "bg-[#eff6d9]",
      iconColor: "text-[#60751d]",
    },
    {
      title: "Last 6 Months",
      value: formatCurrency(earnings?.lastSixMonthRevenue ?? 0, currency),
      description: "Revenue generated in recent months",
      icon: TrendingUp,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Paid Sales",
      value: String(earnings?.lifetimeOrders ?? 0),
      description: "Successful non-cancelled orders",
      icon: ShoppingBag,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(averageOrderValue, currency),
      description: "Average revenue per eligible order",
      icon: ChartNoAxesCombined,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
  ];

  const monthlyTrend = earnings?.monthlyTrend || [];
  const topProducts = earnings?.topProducts || [];
  const recentOrders = stats?.recentOrders || [];

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#eff6d9] px-3 py-1.5 text-xs font-semibold text-[#60751d]">
            <Wallet size={14} />
            Seller Finance
          </div>

          <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
            Earnings & Sales
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Track your store revenue, sales performance and customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchEarnings(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* ERROR STATE */}
      {error && !stats && (
        <section className="rounded-2xl border border-red-100 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={22} className="mt-0.5 shrink-0 text-red-600" />

            <div className="flex-1">
              <h3 className="font-semibold text-red-800">
                Could not load earnings
              </h3>

              <p className="mt-1 text-sm leading-6 text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => void fetchEarnings()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          </div>
        </section>
      )}

      {/* LOADING STATE */}
      {loading && !stats ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-[#E5E5DC] bg-white">
          <Loader2 size={32} className="animate-spin text-[#172B3A]" />

          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading your earnings...
          </p>
        </div>
      ) : stats ? (
        <>
          {/* SUMMARY CARDS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard key={card.title} {...card} />
            ))}
          </section>

          {/* EXTRA SALES SUMMARY */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Package size={20} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Total Listings</p>

                  <p className="text-xl font-bold text-[#172B3A]">
                    {stats.listings.total}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <BadgeCheck size={20} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Active Listings</p>

                  <p className="text-xl font-bold text-[#172B3A]">
                    {stats.listings.active}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <Truck size={20} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Pending Shipments</p>

                  <p className="text-xl font-bold text-[#172B3A]">
                    {stats.orders.pendingShipments}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* MONTHLY REVENUE + STATUS BREAKDOWN */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5 sm:p-6 xl:col-span-2">
              <MonthlyRevenueChart data={monthlyTrend} currency={currency} />
            </div>

            <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5 sm:p-6">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-[#172B3A]">
                  Order Breakdown
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Distribution of your paid orders by status.
                </p>
              </div>

              <StatusBreakdown items={earnings?.orderStatusBreakdown || []} />
            </div>
          </section>

          {/* TOP PRODUCTS */}
          <section className="overflow-hidden rounded-2xl border border-[#E5E5DC] bg-white">
            <div className="border-b border-[#E5E5DC] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eff6d9] text-[#60751d]">
                  <TrendingUp size={20} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#172B3A]">
                    Top Performing Products
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Your five best-selling products ranked by revenue.
                  </p>
                </div>
              </div>
            </div>

            {topProducts.length === 0 ? (
              <div className="p-8 text-center">
                <Package size={30} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm text-gray-500">
                  No product sales available yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F0F0E9]">
                {topProducts.map((product, index) => (
                  <div
                    key={`${product.title}-${index}`}
                    className="flex flex-col gap-3 p-5 transition hover:bg-[#FCFCFA] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-sm font-bold text-[#172B3A]">
                        #{index + 1}
                      </div>

                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-bold text-[#172B3A]">
                          {product.title}
                        </h4>

                        <p className="mt-1 text-xs text-gray-500">
                          {product.orders} successful sales
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-sm font-bold text-[#172B3A]">
                        {formatCurrency(product.revenue, currency)}
                      </p>

                      <p className="mt-1 text-[11px] text-gray-400">
                        Total product revenue
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* RECENT SALES */}
          <section className="overflow-hidden rounded-2xl border border-[#E5E5DC] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E5E5DC] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="text-lg font-bold text-[#172B3A]">
                  Recent Sales
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Latest successful customer orders.
                </p>
              </div>

              <a
                href="/dashboard/seller/orders"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] transition hover:text-[#829c24]"
              >
                Manage Orders
                <ArrowUpRight size={16} />
              </a>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingBag size={30} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm text-gray-500">
                  You haven't received any sales yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F0F0E9]">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 p-5 transition hover:bg-[#FCFCFA] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                        <ShoppingBag size={20} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-bold text-[#172B3A]">
                            #{order.orderNumber || order.id.slice(-8)}
                          </p>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${getStatusStyle(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <h4 className="mt-1 truncate text-sm font-semibold text-[#172B3A]">
                          {order.product.title}
                        </h4>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                          <span>{order.buyerName}</span>

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={12} />
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-sm font-bold text-[#172B3A]">
                        {formatCurrency(
                          order.totalAmount,
                          order.currency || currency,
                        )}
                      </p>

                      <p className="mt-1 text-[11px] text-gray-400">
                        Order amount
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* INFORMATION NOTE */}
          <section className="flex items-start gap-3 rounded-2xl border border-[#DCE5C4] bg-[#F4F8E9] p-4">
            <CalendarDays
              size={19}
              className="mt-0.5 shrink-0 text-[#647C2D]"
            />

            <div>
              <p className="text-sm font-bold text-[#34451B]">
                Revenue reporting
              </p>

              <p className="mt-1 text-xs leading-5 text-[#66754B]">
                Earnings are calculated from successfully paid, non-cancelled
                orders. Refunded and unpaid payments are excluded from your
                revenue report. The monthly chart uses the payment date where
                available.
              </p>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
