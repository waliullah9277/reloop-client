"use client";

import { useCallback, useEffect, useState } from "react";
import type { ComponentType } from "react";

import {
  RefreshCw,
  Wallet,
  ShoppingBag,
  CreditCard,
  TrendingUp,
  Package,
  Users,
  CalendarDays,
  ChartNoAxesCombined,
  BarChart3,
  Loader2,
  AlertCircle,
  Eye,
  ClipboardList,
  CheckCircle2,
  Clock3,
  XCircle,
  Layers,
} from "lucide-react";

import { toast } from "sonner";

import {
  getAdminReports,
  type AdminReportRange,
  type AdminReportsData,
  type AdminReportTrend,
  type AdminListingStatusBreakdown,
  type AdminPopularCategory,
  type AdminSellerApplicationTrend,
} from "@/services/admin-reports.service";

// ==========================================
// CONSTANTS
// ==========================================

const RANGE_OPTIONS: {
  label: string;
  value: AdminReportRange;
}[] = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 90 Days", value: "90d" },
  { label: "Last 12 Months", value: "12m" },
];

const initialReports: AdminReportsData = {
  range: "30d",

  period: {
    startDate: "",
    endDate: "",
  },

  summary: {
    totalRevenue: 0,
    totalOrders: 0,
    totalTransactions: 0,
    averageOrderValue: 0,
    currency: "BDT",
  },

  trends: [],
  topCategories: [],
  topSellers: [],

  listingStatusBreakdown: [],
  popularCategories: [],

  sellerApplications: {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  },

  sellerApplicationTrends: [],

  generatedAt: "",
};

// ==========================================
// FORMATTERS
// ==========================================

function formatMoney(value: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)}`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-BD").format(Number(value) || 0);
}

function formatCompactMoney(value: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0)}`;
}

function formatPeriodLabel(period: string) {
  if (!period) return "";

  const isMonthly = /^\d{4}-\d{2}$/.test(period);

  const date = new Date(
    isMonthly ? `${period}-01T12:00:00` : `${period}T12:00:00`,
  );

  if (Number.isNaN(date.getTime())) {
    return period;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    ...(isMonthly ? { year: "2-digit" as const } : { day: "2-digit" as const }),
  });
}

function formatDateTime(value: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getDateLabels(data: AdminReportTrend[]) {
  if (data.length <= 7) {
    return data.map((item, index) => ({
      ...item,
      index,
    }));
  }

  const indexes = new Set<number>();

  for (let index = 0; index < 7; index++) {
    indexes.add(Math.round((index * (data.length - 1)) / 6));
  }

  return Array.from(indexes).map((index) => ({
    ...data[index],
    index,
  }));
}

// ==========================================
// SUMMARY CARD
// ==========================================

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  loading,
}: {
  title: string;
  value: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
          <Icon size={21} />
        </div>
      </div>

      {loading ? (
        <div className="mt-4 h-9 w-32 animate-pulse rounded-lg bg-gray-100" />
      ) : (
        <h2 className="mt-4 break-words text-2xl font-bold text-[#172B3A] sm:text-3xl">
          {value}
        </h2>
      )}

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

// ==========================================
// EMPTY STATE
// ==========================================

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F6F4EE] text-gray-400">
        <ChartNoAxesCombined size={25} />
      </div>

      <p className="mt-4 text-sm font-semibold text-[#172B3A]">
        No report data available
      </p>

      <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">{message}</p>
    </div>
  );
}

// ==========================================
// REVENUE TREND CHART
// ==========================================

function RevenueTrendChart({ data }: { data: AdminReportTrend[] }) {
  if (data.length === 0) {
    return (
      <EmptyChart message="There are no successful payments in this period." />
    );
  }

  const width = 900;
  const height = 300;

  const paddingLeft = 65;
  const paddingRight = 25;
  const paddingTop = 25;
  const paddingBottom = 48;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maximum = Math.max(1, ...data.map((item) => Number(item.revenue) || 0));

  const points = data.map((item, index) => {
    const x =
      data.length === 1
        ? paddingLeft + chartWidth / 2
        : paddingLeft + (index / (data.length - 1)) * chartWidth;

    const y =
      paddingTop +
      chartHeight -
      ((Number(item.revenue) || 0) / maximum) * chartHeight;

    return {
      x,
      y,
      item,
    };
  });

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");

  const areaPoints = [
    `${points[0].x},${paddingTop + chartHeight}`,
    ...points.map((point) => `${point.x},${point.y}`),
    `${points[points.length - 1].x},${paddingTop + chartHeight}`,
  ].join(" ");

  const horizontalLines = [0, 0.25, 0.5, 0.75, 1];

  const dateLabels = getDateLabels(data);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Revenue trend chart"
        className="h-auto min-w-[620px] w-full overflow-visible"
      >
        {horizontalLines.map((line) => {
          const y = paddingTop + line * chartHeight;
          const value = maximum * (1 - line);

          return (
            <g key={line}>
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="#EAE8DF"
                strokeDasharray="4 5"
              />

              <text
                x={paddingLeft - 10}
                y={y + 4}
                fill="#9CA3AF"
                textAnchor="end"
                fontSize="11"
              >
                {formatCompactMoney(value)}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill="#D7F36B" opacity="0.22" />

        <polyline
          points={linePoints}
          fill="none"
          stroke="#172B3A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <g key={`${point.item.period}-${index}`}>
            <title>
              {formatPeriodLabel(point.item.period)}:{" "}
              {formatMoney(point.item.revenue)}
            </title>

            <circle
              cx={point.x}
              cy={point.y}
              r={data.length > 50 ? 2 : 4}
              fill="#D7F36B"
              stroke="#172B3A"
              strokeWidth="2"
            />
          </g>
        ))}

        {dateLabels.map((item) => {
          const x =
            data.length === 1
              ? paddingLeft + chartWidth / 2
              : paddingLeft + (item.index / (data.length - 1)) * chartWidth;

          return (
            <text
              key={`${item.period}-${item.index}`}
              x={x}
              y={height - 15}
              fill="#9CA3AF"
              fontSize="11"
              textAnchor="middle"
            >
              {formatPeriodLabel(item.period)}
            </text>
          );
        })}
      </svg>

      <div className="mt-2 flex items-center justify-center gap-2 text-xs text-gray-500">
        <span className="h-2.5 w-2.5 rounded-full bg-[#172B3A]" />
        Successful payment revenue
      </div>
    </div>
  );
}

// ==========================================
// ORDER TREND CHART
// ==========================================

function OrderTrendChart({ data }: { data: AdminReportTrend[] }) {
  if (data.length === 0) {
    return <EmptyChart message="There are no paid orders in this period." />;
  }

  const maximum = Math.max(1, ...data.map((item) => Number(item.orders) || 0));

  const dateLabels = getDateLabels(data);

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex h-[260px] min-w-[650px] flex-col">
        <div className="flex flex-1 items-end gap-1.5 border-b border-gray-100 px-2">
          {data.map((item, index) => {
            const count = Number(item.orders) || 0;

            const height = count > 0 ? Math.max(4, (count / maximum) * 100) : 0;

            return (
              <div
                key={`${item.period}-${index}`}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                title={`${formatPeriodLabel(item.period)}: ${formatNumber(count)} orders`}
              >
                <span className="mb-1 hidden text-[10px] text-gray-500 group-hover:block">
                  {count}
                </span>

                <div
                  className="w-full max-w-[25px] rounded-t-md bg-[#D7F36B] transition-all group-hover:bg-[#b9dc4e]"
                  style={{
                    height: `${height}%`,
                    minHeight: count > 0 ? "4px" : "0px",
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="relative mt-3 h-6">
          {dateLabels.map((item) => {
            const left =
              data.length === 1 ? 50 : (item.index / (data.length - 1)) * 100;

            return (
              <span
                key={`${item.period}-${item.index}`}
                className="absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-gray-400"
                style={{ left: `${left}%` }}
              >
                {formatPeriodLabel(item.period)}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
        <span className="h-2.5 w-2.5 rounded-sm bg-[#D7F36B]" />
        Paid orders
      </div>
    </div>
  );
}

// ==========================================
// TOP SELLING CATEGORIES
// ==========================================

function TopCategories({
  categories,
}: {
  categories: AdminReportsData["topCategories"];
}) {
  const maximum = Math.max(
    1,
    ...categories.map((item) => Number(item.revenue) || 0),
  );

  if (categories.length === 0) {
    return (
      <EmptyChart message="Category sales will appear here after successful purchases." />
    );
  }

  return (
    <div className="space-y-5">
      {categories.map((category, index) => {
        const percentage = (Number(category.revenue) / maximum) * 100;

        return (
          <div key={`${category.categoryName}-${index}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F6F4EE] text-xs font-bold text-[#172B3A]">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172B3A]">
                    {category.categoryName}
                  </p>

                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatNumber(category.orders)} paid orders
                  </p>
                </div>
              </div>

              <p className="shrink-0 text-sm font-bold text-[#172B3A]">
                {formatMoney(category.revenue)}
              </p>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#D7F36B]"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// TOP SELLERS
// ==========================================

function TopSellers({ sellers }: { sellers: AdminReportsData["topSellers"] }) {
  if (sellers.length === 0) {
    return (
      <EmptyChart message="Seller performance will appear here after successful purchases." />
    );
  }

  return (
    <div className="space-y-3">
      {sellers.map((seller, index) => (
        <div
          key={`${seller.sellerId}-${index}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-4 transition hover:bg-[#FCFBF8]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
              <Users size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#172B3A]">
                {seller.sellerName}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {formatNumber(seller.orders)} paid orders
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-[#172B3A]">
              {formatMoney(seller.revenue)}
            </p>

            <p className="mt-1 text-[10px] text-gray-400">Rank #{index + 1}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// LISTING STATUS DISTRIBUTION
// ==========================================

function ListingStatusDistribution({
  items,
}: {
  items: AdminListingStatusBreakdown[];
}) {
  const total = items.reduce((sum, item) => sum + item.total, 0);

  const styles: Record<string, string> = {
    PENDING: "bg-amber-400",
    APPROVED: "bg-emerald-500",
    REJECTED: "bg-red-400",
    SOLD: "bg-blue-500",
    REMOVED: "bg-gray-500",
    UNKNOWN: "bg-gray-400",
  };

  if (items.length === 0 || total === 0) {
    return (
      <EmptyChart message="Listing status information will appear here when listings are available." />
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
          const status = item.status.toUpperCase();
          const percentage = (item.total / total) * 100;

          return (
            <div
              key={item.status}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`h-3 w-3 shrink-0 rounded-full ${
                    styles[status] || "bg-gray-400"
                  }`}
                />

                <span className="truncate text-sm font-semibold text-[#172B3A]">
                  {status}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-4 text-right">
                <span className="text-xs text-gray-400">
                  {percentage.toFixed(1)}%
                </span>

                <span className="w-10 text-sm font-bold text-[#172B3A]">
                  {formatNumber(item.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-100 pt-3 text-xs text-gray-500">
        Total listings:{" "}
        <strong className="text-[#172B3A]">{formatNumber(total)}</strong>
      </div>
    </div>
  );
}

// ==========================================
// POPULAR CATEGORIES BY VIEWS
// ==========================================

function PopularCategories({
  categories,
}: {
  categories: AdminPopularCategory[];
}) {
  const maximum = Math.max(1, ...categories.map((item) => item.totalViews));

  if (categories.length === 0) {
    return (
      <EmptyChart message="Popular category data will appear here when approved listings are available." />
    );
  }

  return (
    <div className="space-y-5">
      {categories.map((category, index) => {
        const percentage = (category.totalViews / maximum) * 100;

        return (
          <div key={`${category.categoryName}-${index}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                  {index + 1}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172B3A]">
                    {category.categoryName}
                  </p>

                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatNumber(category.listings)} approved listings
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-[#172B3A]">
                  {formatNumber(category.totalViews)}
                </p>

                <p className="text-[10px] text-gray-400">Views</p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#D7F36B]"
                style={{
                  width: `${percentage}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// SELLER APPLICATION SUMMARY CARD
// ==========================================

function ApplicationMetric({
  title,
  value,
  icon: Icon,
  color,
  background,
}: {
  title: string;
  value: number;
  icon: ComponentType<{ size?: number; className?: string }>;
  color: string;
  background: string;
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4">
      <div
        className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${background} ${color}`}
      >
        <Icon size={19} />
      </div>

      <p className="text-xs font-medium text-gray-500">{title}</p>

      <p className="mt-1 text-2xl font-bold text-[#172B3A]">
        {formatNumber(value)}
      </p>
    </div>
  );
}

// ==========================================
// APPLICATION TRENDS
// ==========================================

function SellerApplicationTrendChart({
  data,
}: {
  data: AdminSellerApplicationTrend[];
}) {
  if (data.length === 0) {
    return (
      <EmptyChart message="Seller application trends will appear here when applications are submitted." />
    );
  }

  const maximum = Math.max(
    1,
    ...data.flatMap((item) => [
      item.applications,
      item.reviewedApproved,
      item.reviewedRejected,
    ]),
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex h-[285px] min-w-[600px] flex-col">
        <div className="flex flex-1 items-end gap-3 border-b border-gray-100 px-3">
          {data.map((item) => {
            const bars = [
              {
                key: "applications",
                value: item.applications,
                color: "bg-[#D7F36B]",
                label: "Applications",
              },
              {
                key: "approved",
                value: item.reviewedApproved,
                color: "bg-emerald-500",
                label: "Approved reviews",
              },
              {
                key: "rejected",
                value: item.reviewedRejected,
                color: "bg-red-400",
                label: "Rejected reviews",
              },
            ];

            return (
              <div
                key={item.period}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <div className="flex h-full w-full items-end justify-center gap-1.5">
                  {bars.map((bar) => {
                    const height =
                      bar.value > 0
                        ? Math.max(3, (bar.value / maximum) * 100)
                        : 0;

                    return (
                      <div
                        key={bar.key}
                        title={`${bar.label}: ${bar.value}`}
                        className={`w-full max-w-[17px] rounded-t-md ${bar.color}`}
                        style={{
                          height: `${height}%`,
                          minHeight: bar.value > 0 ? "3px" : "0px",
                        }}
                      />
                    );
                  })}
                </div>

                <p className="mt-3 w-full truncate text-center text-[10px] text-gray-400">
                  {formatPeriodLabel(item.period)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-4 text-[11px] text-gray-500">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#D7F36B]" />
            Applications created
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Approved reviews
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-400" />
            Rejected reviews
          </span>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN ADMIN REPORTS PAGE
// ==========================================

export default function AdminReportsPage() {
  const [range, setRange] = useState<AdminReportRange>("30d");

  const [reports, setReports] = useState<AdminReportsData>(initialReports);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD REPORTS
  // ==========================================

  const loadReports = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const result = await getAdminReports(range);

        setReports(result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load reports";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range],
  );

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handleRefresh = () => {
    void loadReports(true);
  };

  const reportStart = reports.period.startDate
    ? formatDateTime(reports.period.startDate)
    : "—";

  const reportEnd = reports.period.endDate
    ? formatDateTime(reports.period.endDate)
    : "—";

  const applications = reports.sellerApplications;

  return (
    <div className="space-y-7">
      {/* =====================================
          HEADER
      ====================================== */}

      <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            ADMIN / ANALYTICS
          </p>

          <h2 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Reports & Analytics
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Track marketplace revenue, sales performance, listing activity and
            seller applications.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={range}
            onChange={(event) =>
              setRange(event.target.value as AdminReportRange)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#172B3A] outline-none transition focus:border-[#172B3A]"
          >
            {RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#264456] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading || refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* =====================================
          REPORT PERIOD
      ====================================== */}

      <section className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#eae8df] bg-white px-5 py-4 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <CalendarDays size={15} className="text-[#172B3A]" />

          <span className="font-semibold text-[#172B3A]">Selected Period</span>
        </div>

        <span>
          From: <strong className="text-gray-700">{reportStart}</strong>
        </span>

        <span>
          To: <strong className="text-gray-700">{reportEnd}</strong>
        </span>

        {reports.generatedAt && (
          <span className="sm:ml-auto">
            Generated: {formatDateTime(reports.generatedAt)}
          </span>
        )}
      </section>

      {/* =====================================
          ERROR STATE
      ====================================== */}

      {error && !loading && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <AlertCircle size={19} className="shrink-0 text-red-500" />

          <p className="flex-1 text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={handleRefresh}
            className="text-sm font-semibold text-red-700 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* =====================================
          REVENUE SUMMARY
      ====================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Revenue"
          value={formatMoney(reports.summary.totalRevenue)}
          description="Successfully paid payment revenue"
          icon={Wallet}
          loading={loading}
        />

        <SummaryCard
          title="Paid Orders"
          value={formatNumber(reports.summary.totalOrders)}
          description="Orders with successful payments"
          icon={ShoppingBag}
          loading={loading}
        />

        <SummaryCard
          title="Transactions"
          value={formatNumber(reports.summary.totalTransactions)}
          description="Successfully completed payments"
          icon={CreditCard}
          loading={loading}
        />

        <SummaryCard
          title="Average Order Value"
          value={formatMoney(reports.summary.averageOrderValue)}
          description="Revenue divided by paid orders"
          icon={TrendingUp}
          loading={loading}
        />
      </section>

      {/* =====================================
          REVENUE TREND
      ====================================== */}

      <section className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                <TrendingUp size={19} />
              </div>

              <h3 className="text-lg font-bold text-[#172B3A]">
                Revenue Trend
              </h3>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Revenue generated from successful payments.
            </p>
          </div>

          <p className="text-sm font-bold text-[#172B3A]">
            {loading ? "Loading..." : formatMoney(reports.summary.totalRevenue)}
          </p>
        </div>

        {loading ? (
          <div className="flex h-[280px] items-center justify-center">
            <Loader2 className="animate-spin text-[#172B3A]" size={28} />
          </div>
        ) : (
          <RevenueTrendChart data={reports.trends} />
        )}
      </section>

      {/* =====================================
          PAID ORDER TREND
      ====================================== */}

      <section className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
              <BarChart3 size={19} />
            </div>

            <h3 className="text-lg font-bold text-[#172B3A]">
              Paid Orders Trend
            </h3>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Number of successfully paid orders during the selected period.
          </p>
        </div>

        {loading ? (
          <div className="flex h-[260px] items-center justify-center">
            <Loader2 className="animate-spin text-[#172B3A]" size={28} />
          </div>
        ) : (
          <OrderTrendChart data={reports.trends} />
        )}
      </section>

      {/* =====================================
          TOP CATEGORIES AND SELLERS
      ====================================== */}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                <Package size={19} />
              </div>

              <h3 className="text-lg font-bold text-[#172B3A]">
                Top Selling Categories
              </h3>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Categories ranked by revenue.
            </p>
          </div>

          {loading ? (
            <div className="flex h-[260px] items-center justify-center">
              <Loader2 className="animate-spin text-[#172B3A]" size={28} />
            </div>
          ) : (
            <TopCategories categories={reports.topCategories} />
          )}
        </div>

        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                <Users size={19} />
              </div>

              <h3 className="text-lg font-bold text-[#172B3A]">
                Top Performing Sellers
              </h3>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Sellers ranked by successful sales revenue.
            </p>
          </div>

          {loading ? (
            <div className="flex h-[260px] items-center justify-center">
              <Loader2 className="animate-spin text-[#172B3A]" size={28} />
            </div>
          ) : (
            <TopSellers sellers={reports.topSellers} />
          )}
        </div>
      </section>

      {/* =====================================
          LISTING STATUS AND POPULAR CATEGORIES
      ====================================== */}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                <Layers size={19} />
              </div>

              <h3 className="text-lg font-bold text-[#172B3A]">
                Listing Status Distribution
              </h3>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Marketplace listings grouped by current moderation and
              availability status.
            </p>
          </div>

          {loading ? (
            <div className="flex h-[260px] items-center justify-center">
              <Loader2 className="animate-spin text-[#172B3A]" size={28} />
            </div>
          ) : (
            <ListingStatusDistribution items={reports.listingStatusBreakdown} />
          )}
        </div>

        <div className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
                <Eye size={19} />
              </div>

              <h3 className="text-lg font-bold text-[#172B3A]">
                Popular Categories
              </h3>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Approved listing categories ranked by total views.
            </p>
          </div>

          {loading ? (
            <div className="flex h-[260px] items-center justify-center">
              <Loader2 className="animate-spin text-[#172B3A]" size={28} />
            </div>
          ) : (
            <PopularCategories categories={reports.popularCategories} />
          )}
        </div>
      </section>

      {/* =====================================
          SELLER APPLICATION SUMMARY
      ====================================== */}

      <section className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
              <ClipboardList size={19} />
            </div>

            <h3 className="text-lg font-bold text-[#172B3A]">
              Seller Application Overview
            </h3>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Seller registration applications and their current review statuses.
          </p>
        </div>

        {loading ? (
          <div className="flex h-36 items-center justify-center">
            <Loader2 className="animate-spin text-[#172B3A]" size={28} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ApplicationMetric
              title="Total Applications"
              value={applications.total}
              icon={ClipboardList}
              color="text-[#172B3A]"
              background="bg-[#F6F4EE]"
            />

            <ApplicationMetric
              title="Pending Review"
              value={applications.pending}
              icon={Clock3}
              color="text-amber-700"
              background="bg-amber-50"
            />

            <ApplicationMetric
              title="Approved Sellers"
              value={applications.approved}
              icon={CheckCircle2}
              color="text-emerald-700"
              background="bg-emerald-50"
            />

            <ApplicationMetric
              title="Rejected Applications"
              value={applications.rejected}
              icon={XCircle}
              color="text-red-600"
              background="bg-red-50"
            />
          </div>
        )}
      </section>

      {/* =====================================
          SELLER APPLICATION TRENDS
      ====================================== */}

      <section className="rounded-2xl border border-[#eae8df] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F4EE] text-[#172B3A]">
              <Users size={19} />
            </div>

            <h3 className="text-lg font-bold text-[#172B3A]">
              Seller Application Activity
            </h3>
          </div>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Monthly applications created and applications approved or rejected
            during review.
          </p>
        </div>

        {loading ? (
          <div className="flex h-[280px] items-center justify-center">
            <Loader2 className="animate-spin text-[#172B3A]" size={28} />
          </div>
        ) : (
          <SellerApplicationTrendChart data={reports.sellerApplicationTrends} />
        )}
      </section>

      {/* =====================================
          FOOTER
      ====================================== */}

      <section className="flex flex-col justify-between gap-2 rounded-2xl bg-[#172B3A] p-5 text-white sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-sm font-semibold">Marketplace Analytics</p>

          <p className="mt-1 text-xs text-white/60">
            Revenue includes successful payments. Listing and seller application
            statistics reflect their recorded database statuses.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#D7F36B]">
          <ChartNoAxesCombined size={17} />
          Live report data
        </div>
      </section>
    </div>
  );
}
