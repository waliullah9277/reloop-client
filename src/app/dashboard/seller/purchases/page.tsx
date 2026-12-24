"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMyOrders,
  type BuyerOrder,
  type OrderStatus,
} from "@/services/order.service";

type PurchaseFilter = "ALL" | OrderStatus;

const FILTERS: { label: string; value: PurchaseFilter }[] = [
  { label: "All Purchases", value: "ALL" },
  { label: "Placed", value: "PLACED" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function formatPrice(amount: number, currency = "BDT") {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `৳ ${(amount || 0).toLocaleString("en-BD")}`;
  }
}

function formatDate(date: string) {
  if (!date) return "N/A";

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

function getStatusLabel(status: OrderStatus) {
  const labels: Partial<Record<OrderStatus, string>> = {
    PLACED: "Order Placed",
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return labels[status] || status;
}

function getStatusStyle(status: OrderStatus) {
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

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PurchaseFilter>("ALL");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const fetchPurchases = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getMyOrders(page, 10);

        setOrders(response.data.orders || []);
        setTotalPages(response.data.pagination.totalPages || 1);
        setTotalOrders(response.data.pagination.total || 0);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to load your purchases.";

        setError(message);

        if (showRefresh) {
          toast.error(message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page],
  );

  useEffect(() => {
    void fetchPurchases();
  }, [fetchPurchases]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = filter === "ALL" || order.status === filter;

      const searchableText = [
        order.orderNumber,
        order.product?.title,
        order.sellerName,
        order.deliveryInfo?.city,
        order.deliveryInfo?.fullName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchableText.includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, filter]);

  function handleFilterChange(value: PurchaseFilter) {
    setFilter(value);
  }

  /* -------------------------------------------------------
     LOADING
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="space-y-7">
        <div>
          <div className="h-3 w-32 animate-pulse rounded bg-[#E2E0D8]" />
          <div className="mt-3 h-8 w-48 animate-pulse rounded bg-[#E2E0D8]" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-[#E2E0D8]" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex animate-pulse items-center gap-4 rounded-2xl border border-[#E2E0D8] bg-white p-5"
            >
              <div className="h-20 w-20 shrink-0 rounded-xl bg-[#E2E0D8]" />
              <div className="flex-1 space-y-3">
                <div className="h-4 w-1/2 rounded bg-[#E2E0D8]" />
                <div className="h-3 w-1/3 rounded bg-[#E2E0D8]" />
                <div className="h-3 w-1/4 rounded bg-[#E2E0D8]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     ERROR
  ------------------------------------------------------- */

  if (error && orders.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-5 text-center">
        <AlertCircle size={38} className="text-red-500" />

        <h2 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Unable to Load Purchases
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#65717A]">
          {error}
        </p>

        <button
          type="button"
          onClick={() => void fetchPurchases()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29465b]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            Buyer Activity
          </p>

          <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            My Purchases
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            Track products you have purchased as a ReLoop member.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchPurchases(true)}
          disabled={refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Total Purchases */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7F36B]/30 text-[#172B3A]">
            <ShoppingBag size={21} />
          </div>

          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {totalOrders}
          </p>

          <p className="mt-1 text-xs text-[#899198]">Total Purchases</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Truck size={21} />
          </div>

          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {
              orders.filter((order) =>
                ["PLACED", "CONFIRMED", "SHIPPED"].includes(order.status),
              ).length
            }
          </p>

          <p className="mt-1 text-xs text-[#899198]">Active on This Page</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Package size={21} />
          </div>

          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {orders.filter((order) => order.status === "DELIVERED").length}
          </p>

          <p className="mt-1 text-xs text-[#899198]">Delivered on This Page</p>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899198]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, product or seller..."
            className="h-11 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] pl-10 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A7AA] focus:border-[#172B3A]"
          />
        </div>

        <div className="relative sm:w-52">
          <select
            value={filter}
            onChange={(event) =>
              handleFilterChange(event.target.value as PurchaseFilter)
            }
            className="h-11 w-full appearance-none rounded-xl border border-[#E2E0D8] bg-[#FAFAF7] px-4 pr-10 text-sm font-medium text-[#172B3A] outline-none focus:border-[#172B3A]"
          >
            {FILTERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#65717A]"
          />
        </div>
      </section>

      {/* Error while refreshing */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty State */}
      {filteredOrders.length === 0 ? (
        <section className="rounded-2xl border border-[#E2E0D8] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30 text-[#172B3A]">
            <ShoppingBag size={28} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-bold text-[#172B3A]">
            {orders.length === 0 ? "No Purchases Yet" : "No Matching Purchases"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#65717A]">
            {orders.length === 0
              ? "Products you purchase as a buyer will appear here."
              : "Try changing your search keyword or status filter."}
          </p>

          {orders.length === 0 && (
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#263F50]"
            >
              Explore Products
              <ArrowRight size={16} />
            </Link>
          )}
        </section>
      ) : (
        /* Purchases List */
        <section className="space-y-4">
          {filteredOrders.map((order) => {
            const expanded = expandedOrder === order.id;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white transition hover:shadow-sm"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE8E0] px-4 py-4 sm:px-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#899198]">
                      Order Number
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#172B3A]">
                      #{order.orderNumber || order.id}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(order.status)}`}
                    >
                      {getStatusLabel(order.status)}
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-[#899198]">
                      <CalendarDays size={13} />
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Product */}
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <Link
                    href={`/products/${order.listingId}`}
                    className="flex min-w-0 flex-1 items-center gap-4"
                  >
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F6F4EE]">
                      {order.product?.image ? (
                        <Image
                          src={order.product.image}
                          alt={order.product.title || "Purchased product"}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <Package size={27} className="text-[#899198]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#172B3A] transition hover:text-[#E47B5D]">
                        {order.product?.title || "Product"}
                      </p>

                      <p className="mt-1 text-xs text-[#899198]">
                        {order.product?.categoryName || "Marketplace"}
                      </p>

                      <p className="mt-2 truncate text-xs text-[#65717A]">
                        Seller: {order.sellerName || "ReLoop Seller"}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-4 sm:block sm:min-w-36 sm:text-right">
                    <div>
                      <p className="text-[10px] text-[#899198]">Total Paid</p>

                      <p className="mt-1 text-lg font-bold text-[#172B3A]">
                        {formatPrice(order.totalAmount, order.currency)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedOrder(expanded ? null : order.id)
                      }
                      aria-expanded={expanded}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172B3A] transition hover:text-[#E47B5D] sm:mt-3"
                    >
                      {expanded ? "Hide Details" : "Order Details"}
                      <ChevronDown
                        size={15}
                        className={`transition ${expanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {expanded && (
                  <div className="grid gap-4 border-t border-[#EAE8E0] bg-[#FAFAF7] p-4 sm:grid-cols-2 sm:p-5">
                    <div className="rounded-xl border border-[#EAE8E0] bg-white p-4">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-[#E47B5D]" />

                        <h3 className="text-xs font-bold text-[#172B3A]">
                          Delivery Information
                        </h3>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs leading-5 text-[#65717A]">
                        <p className="font-semibold text-[#172B3A]">
                          {order.deliveryInfo?.fullName || "N/A"}
                        </p>

                        <p>{order.deliveryInfo?.phone || "N/A"}</p>

                        <p>{order.deliveryInfo?.address || "N/A"}</p>

                        <p>
                          {order.deliveryInfo?.city || ""}
                          {order.deliveryInfo?.postalCode
                            ? `, ${order.deliveryInfo.postalCode}`
                            : ""}
                        </p>

                        {order.deliveryInfo?.note && (
                          <p className="border-t border-[#EAE8E0] pt-2">
                            Note: {order.deliveryInfo.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#EAE8E0] bg-white p-4">
                      <div className="flex items-center gap-2">
                        <CreditCard size={16} className="text-[#E47B5D]" />

                        <h3 className="text-xs font-bold text-[#172B3A]">
                          Payment Information
                        </h3>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-[#65717A]">
                        <div className="flex justify-between gap-3">
                          <span>Method</span>
                          <span className="font-semibold text-[#172B3A]">
                            {order.paymentMethod || "STRIPE"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3">
                          <span>Payment Status</span>
                          <span className="font-semibold text-emerald-700">
                            {order.paymentStatus}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3">
                          <span>Quantity</span>
                          <span className="font-semibold text-[#172B3A]">
                            {order.quantity}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 border-t border-[#EAE8E0] pt-2">
                          <span>Unit Price</span>
                          <span className="font-semibold text-[#172B3A]">
                            {formatPrice(order.unitPrice, order.currency)}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3">
                          <span>Total Paid</span>
                          <span className="font-bold text-[#172B3A]">
                            {formatPrice(order.totalAmount, order.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white px-4 py-4">
          <p className="text-xs text-[#899198]">
            Page {page} of {totalPages} · {totalOrders} purchases
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPage((current) => Math.max(1, current - 1));
                setExpandedOrder(null);
              }}
              disabled={page <= 1}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E0D8] px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              onClick={() => {
                setPage((current) => Math.min(totalPages, current + 1));
                setExpandedOrder(null);
              }}
              disabled={page >= totalPages}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E0D8] px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
