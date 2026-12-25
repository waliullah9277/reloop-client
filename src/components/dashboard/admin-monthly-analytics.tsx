"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  RefreshCw,
  TrendingUp,
  Package,
  ShoppingBag,
  Wallet,
  ArrowUpRight,
  BarChart3,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getAdminMonthlyAnalytics,
  type AdminAnalyticsDashboardResponse,
  type AdminMonthlyListingTrend,
  type AdminMonthlyOrderTrend,
} from "@/services/admin-monthly-analytics.service";

function formatMoney(value: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatPeriod(period: string) {
  const [year, month] = period.split("-");

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthName = months[Number(month) - 1];

  return monthName ? `${monthName} '${year.slice(-2)}` : period;
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Wallet;
}) {
  return (
    <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
          <Icon size={21} />
        </div>

        <ArrowUpRight size={17} className="text-gray-300" />
      </div>

      <p className="mt-4 text-sm font-medium text-gray-500">{title}</p>

      <p className="mt-1 break-words text-2xl font-bold text-[#172B3A]">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

// ==========================================
// MONTHLY LISTING CHART
// ==========================================

function MonthlyListingChart({ data }: { data: AdminMonthlyListingTrend[] }) {
  const maximum = Math.max(1, ...data.map((item) => item.totalListings));

  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-400">
        No listing data available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const percentage = (item.totalListings / maximum) * 100;

        return (
          <div
            key={item.period}
            className="grid grid-cols-[62px_minmax(0,1fr)_35px] items-center gap-3"
          >
            <span className="text-[11px] font-medium text-gray-500">
              {formatPeriod(item.period)}
            </span>

            <div className="h-3 overflow-hidden rounded-full bg-[#F1F0E8]">
              <div
                className="h-full rounded-full bg-[#172B3A] transition-all duration-500"
                style={{
                  width: `${percentage}%`,
                  minWidth: item.totalListings > 0 ? "4px" : "0px",
                }}
              />
            </div>

            <span className="text-right text-xs font-bold text-[#172B3A]">
              {item.totalListings}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// MONTHLY ORDER CHART
// ==========================================

function MonthlyOrderChart({ data }: { data: AdminMonthlyOrderTrend[] }) {
  const maximum = Math.max(1, ...data.map((item) => item.totalOrders));

  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-400">
        No order data available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const percentage = (item.totalOrders / maximum) * 100;

        return (
          <div
            key={item.period}
            className="grid grid-cols-[62px_minmax(0,1fr)_35px] items-center gap-3"
          >
            <span className="text-[11px] font-medium text-gray-500">
              {formatPeriod(item.period)}
            </span>

            <div className="h-3 overflow-hidden rounded-full bg-[#F1F0E8]">
              <div
                className="h-full rounded-full bg-[#D7F36B] transition-all duration-500"
                style={{
                  width: `${percentage}%`,
                  minWidth: item.totalOrders > 0 ? "4px" : "0px",
                }}
              />
            </div>

            <span className="text-right text-xs font-bold text-[#172B3A]">
              {item.totalOrders}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// ADMIN MONTHLY ANALYTICS
// ==========================================

export default function AdminMonthlyAnalytics() {
  const [data, setData] = useState<AdminAnalyticsDashboardResponse | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async (manualRefresh = false) => {
    if (manualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const result = await getAdminMonthlyAnalytics();

      setData(result);
    } catch (err) {
      console.error("Admin analytics error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load marketplace analytics.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const listingTrends = data?.analytics.monthlyListingTrends || [];

  const orderTrends = data?.analytics.monthlyOrderTrends || [];

  const listingTotals = listingTrends.reduce(
    (result, item) => ({
      total: result.total + item.totalListings,
      pending: result.pending + item.pendingListings,
      approved: result.approved + item.approvedListings,
      rejected: result.rejected + item.rejectedListings,
      sold: result.sold + item.soldListings,
    }),
    {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      sold: 0,
    },
  );

  const orderTotals = orderTrends.reduce(
    (result, item) => ({
      total: result.total + item.totalOrders,
      paid: result.paid + item.paidOrders,
      delivered: result.delivered + item.deliveredOrders,
    }),
    {
      total: 0,
      paid: 0,
      delivered: 0,
    },
  );

  return (
    <section className="space-y-5">
      {/* =====================================
          SECTION HEADER
      ===================================== */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
              <BarChart3 size={19} />
            </div>

            <h3 className="font-heading text-xl font-bold text-[#172B3A]">
              Marketplace Analytics
            </h3>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Revenue, listing activity and monthly order performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-[#eae8df] bg-white px-3 py-2 text-xs font-semibold text-[#64717A]">
            Last 12 months
          </span>

          <button
            type="button"
            onClick={() => void loadAnalytics(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:opacity-60"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* =====================================
          ERROR STATE
      ===================================== */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-600" />

            <div className="flex-1">
              <p className="text-sm font-semibold text-red-700">
                Unable to load marketplace analytics
              </p>

              <p className="mt-1 text-xs leading-5 text-red-600">{error}</p>
            </div>

            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="text-xs font-bold text-red-700 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* =====================================
          REVENUE SUMMARY
      ===================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Total Platform Revenue"
          value={
            loading && !data
              ? "Loading..."
              : formatMoney(
                  data?.revenue.total || 0,
                  data?.revenue.currency || "BDT",
                )
          }
          description="Lifetime successful payments"
          icon={Wallet}
        />

        <MetricCard
          title="Paid Transactions"
          value={
            loading && !data
              ? "..."
              : (data?.revenue.paidTransactions || 0).toLocaleString()
          }
          description="Successfully paid transactions"
          icon={CheckCircle2}
        />

        <MetricCard
          title="Last 12 Months Orders"
          value={loading && !data ? "..." : orderTotals.total.toLocaleString()}
          description="Orders created during this period"
          icon={ShoppingBag}
        />
      </div>

      {/* =====================================
          MONTHLY LISTING AND ORDER CHARTS
      ===================================== */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Listing Trends */}

        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
                <Package size={21} />
              </div>

              <div>
                <h4 className="font-heading font-bold text-[#172B3A]">
                  Monthly Listing Trends
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  New listings created each month.
                </p>
              </div>
            </div>
          </div>

          {loading && !data ? (
            <div className="space-y-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-4 animate-pulse rounded-full bg-[#F1F0E8]"
                />
              ))}
            </div>
          ) : (
            <MonthlyListingChart data={listingTrends} />
          )}

          {data && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Pending",
                  value: listingTotals.pending,
                },
                {
                  label: "Approved",
                  value: listingTotals.approved,
                },
                {
                  label: "Rejected",
                  value: listingTotals.rejected,
                },
                {
                  label: "Sold",
                  value: listingTotals.sold,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[#F6F4EE] p-3">
                  <p className="text-[10px] font-medium text-gray-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-lg font-bold text-[#172B3A]">
                    {item.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Trends */}

        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <ShoppingBag size={21} />
              </div>

              <div>
                <h4 className="font-heading font-bold text-[#172B3A]">
                  Monthly Order Trends
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  Orders created each month.
                </p>
              </div>
            </div>
          </div>

          {loading && !data ? (
            <div className="space-y-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-4 animate-pulse rounded-full bg-[#F1F0E8]"
                />
              ))}
            </div>
          ) : (
            <MonthlyOrderChart data={orderTrends} />
          )}

          {data && (
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                {
                  label: "Paid",
                  value: orderTotals.paid,
                },
                {
                  label: "Delivered",
                  value: orderTotals.delivered,
                },
                {
                  label: "Total",
                  value: orderTotals.total,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[#F6F4EE] p-3">
                  <p className="text-[10px] font-medium text-gray-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-lg font-bold text-[#172B3A]">
                    {item.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* =====================================
          POPULAR CATEGORIES
      ===================================== */}

      {data && (
        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                <TrendingUp size={21} />
              </div>

              <div>
                <h4 className="font-heading font-bold text-[#172B3A]">
                  Popular Categories
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  Ranked by approved listing count.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/admin/categories"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#172B3A] hover:text-[#E47B5D]"
            >
              Manage
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {data.analytics.popularCategories.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">
              No approved category listings available.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.analytics.popularCategories.map((category, index) => (
                <div
                  key={category.categoryName}
                  className="rounded-xl bg-[#F6F4EE] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E47B5D]">
                      #{index + 1}
                    </span>

                    <Package size={16} className="text-[#172B3A]/50" />
                  </div>

                  <p className="mt-3 truncate text-sm font-bold text-[#172B3A]">
                    {category.categoryName}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {category.listings.toLocaleString()} approved listings
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================
          REPORT FOOTNOTE
      ===================================== */}

      <div className="rounded-xl border border-[#eae8df] bg-white p-4">
        <div className="flex items-start gap-3">
          <TrendingUp size={17} className="mt-0.5 shrink-0 text-[#172B3A]" />

          <p className="text-xs leading-6 text-gray-500">
            Monthly trends are calculated from MongoDB records using the
            Asia/Dhaka timezone. Revenue represents successful payment records.
            Archived listings are excluded from active marketplace statistics.
          </p>
        </div>
      </div>
    </section>
  );
}
