"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  LoaderCircle,
  Package,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMyOrders,
  type BuyerOrder,
  type OrderStatus,
} from "@/services/order.service";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "N/A";
  }

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status: OrderStatus) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700";

    case "CANCELLED":
      return "bg-red-50 text-red-700";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700";

    case "CONFIRMED":
      return "bg-indigo-50 text-indigo-700";

    default:
      return "bg-amber-50 text-amber-700";
  }
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders(1, 50);

      setOrders(response.data.orders);
    } catch (error) {
      console.error("Fetch buyer orders error:", error);

      setError(
        error instanceof Error ? error.message : "Unable to load your orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const activeOrders = orders.filter(
    (order) => !["DELIVERED", "CANCELLED"].includes(order.status),
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED",
  ).length;

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            Purchase History
          </p>

          <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            View and track all your ReLoop purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4">
          <ShoppingBag size={19} className="text-[#E47B5D]" />

          <p className="mt-3 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : orders.length}
          </p>

          <p className="mt-1 text-xs text-[#899198]">Total Orders</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4">
          <Package size={19} className="text-[#E47B5D]" />

          <p className="mt-3 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : activeOrders}
          </p>

          <p className="mt-1 text-xs text-[#899198]">Active Orders</p>
        </div>

        <div className="col-span-2 rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:col-span-1">
          <PackageCheck size={19} className="text-emerald-600" />

          <p className="mt-3 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : deliveredOrders}
          </p>

          <p className="mt-1 text-xs text-[#899198]">Delivered</p>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-[#E2E0D8] bg-white">
          <div className="flex items-center gap-3 text-sm text-[#65717A]">
            <LoaderCircle size={19} className="animate-spin" />
            Loading your orders...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="mt-4 rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && orders.length === 0 && (
        <div className="rounded-2xl border border-[#E2E0D8] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30 text-[#172B3A]">
            <ShoppingBag size={28} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-bold text-[#172B3A]">
            No orders yet
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#65717A]">
            You haven't purchased anything yet. Explore the marketplace and
            discover something worth keeping.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#263F50]"
          >
            Explore Products
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Orders list */}
      {!loading && !error && orders.length > 0 && (
        <section className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#E2E0D8] bg-white p-4 transition hover:shadow-sm sm:p-5"
            >
              {/* Order header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE8E0] pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#899198]">
                    Order Number
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#172B3A]">
                    {order.orderNumber}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${statusStyle(
                    order.status,
                  )}`}
                >
                  {order.status.replaceAll("_", " ")}
                </span>
              </div>

              {/* Order details */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F6F4EE]">
                  {order.product?.image ? (
                    <Image
                      src={order.product.image}
                      alt={order.product.title || "Product"}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="text-[#A0A9AE]" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 text-sm font-bold text-[#172B3A]">
                    {order.product?.title || "ReLoop Product"}
                  </h2>

                  <p className="mt-1 text-xs text-[#899198]">
                    {order.product?.categoryName || "Marketplace"} ·{" "}
                    {order.product?.condition || "Used"}
                  </p>

                  <p className="mt-2 text-xs text-[#65717A]">
                    <CalendarDays className="mr-1 inline" size={13} />
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="sm:text-right">
                    <p className="text-[10px] text-[#899198]">Total Amount</p>

                    <p className="mt-1 text-base font-bold text-[#172B3A]">
                      {formatPrice(order.totalAmount)}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-emerald-700">
                      Stripe Payment · Paid
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/buyer/orders/${order.id}`}
                    className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#E2E0D8] px-3 text-xs font-bold text-[#172B3A] transition hover:bg-[#F6F4EE]"
                  >
                    Details
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
