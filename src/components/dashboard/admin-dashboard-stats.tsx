"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import { getAdminDashboardStats } from "@/services/admin.service";
import type { AdminDashboardStats as DashboardStats } from "@/services/admin.service";

const overviewCards = [
  {
    title: "Total Users",
    description: "Registered marketplace users",
    icon: Users,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    getValue: (stats: DashboardStats) => stats.users.total,
  },
  {
    title: "Total Sellers",
    description: "Registered seller accounts",
    icon: Store,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    getValue: (stats: DashboardStats) => stats.sellers.total,
  },
  {
    title: "Total Listings",
    description: "Products on ReLoop",
    icon: Package,
    iconBg: "bg-lime-50",
    iconColor: "text-lime-700",
    getValue: (stats: DashboardStats) => stats.listings.total,
  },
  {
    title: "Total Orders",
    description: "Marketplace transactions",
    icon: ShoppingBag,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
    getValue: (stats: DashboardStats) => stats.orders.total,
  },
];

function StatusMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-[#F6F4EE] p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-bold text-[#172B3A]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

export default function AdminDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminDashboardStats();

      setStats(data);
    } catch (err) {
      console.error("Admin dashboard statistics error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  return (
    <section>
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#172B3A]">
            Platform Overview
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            A quick look at your marketplace performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">
            Unable to load dashboard statistics
          </p>

          <p className="mt-1 text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => void loadStats()}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon size={23} />
                </div>

                <ArrowUpRight size={18} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <h4 className="mt-1 text-3xl font-bold text-[#172B3A]">
                {loading && !stats
                  ? "..."
                  : stats
                    ? card.getValue(stats).toLocaleString()
                    : "—"}
              </h4>

              <p className="mt-2 text-xs text-gray-400">{card.description}</p>
            </div>
          );
        })}
      </div>

      {stats && (
        <>
          {/* Seller Statistics */}
          <div className="mt-6 rounded-2xl border border-[#eae8df] bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Store size={20} />
              </div>

              <div>
                <h4 className="font-heading font-bold text-[#172B3A]">
                  Seller Overview
                </h4>
                <p className="text-xs text-gray-500">
                  Seller account approval status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatusMetric label="Total Sellers" value={stats.sellers.total} />
              <StatusMetric label="Pending" value={stats.sellers.pending} />
              <StatusMetric label="Approved" value={stats.sellers.approved} />
              <StatusMetric label="Rejected" value={stats.sellers.rejected} />
            </div>
          </div>

          {/* Listing Statistics */}
          <div className="mt-5 rounded-2xl border border-[#eae8df] bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
                <Package size={20} />
              </div>

              <div>
                <h4 className="font-heading font-bold text-[#172B3A]">
                  Listing Overview
                </h4>
                <p className="text-xs text-gray-500">
                  Marketplace product approval status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatusMetric
                label="Total Listings"
                value={stats.listings.total}
              />
              <StatusMetric label="Pending" value={stats.listings.pending} />
              <StatusMetric label="Approved" value={stats.listings.approved} />
              <StatusMetric label="Rejected" value={stats.listings.rejected} />
            </div>
          </div>

          {/* Other Statistics */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
              <p className="text-sm text-gray-500">Total Buyers</p>
              <p className="mt-2 text-2xl font-bold text-[#172B3A]">
                {stats.users.buyers.toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
              <p className="text-sm text-gray-500">Total Categories</p>
              <p className="mt-2 text-2xl font-bold text-[#172B3A]">
                {stats.categories.total.toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
              <p className="text-sm text-gray-500">Total Reviews</p>
              <p className="mt-2 text-2xl font-bold text-[#172B3A]">
                {stats.reviews.total.toLocaleString()}
              </p>
            </div>
          </div>

          <p className="mt-4 text-right text-xs text-gray-400">
            Last updated: {new Date(stats.generatedAt).toLocaleString()}
          </p>
        </>
      )}
    </section>
  );
}
