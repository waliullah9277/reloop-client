"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  LoaderCircle,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getSellerOrders,
  getSellerOrderById,
  updateSellerOrderStatus,
  type BuyerOrder,
  type OrderStatus,
} from "@/services/order.service";

type StatusFilter = "ALL" | OrderStatus;

const filters: { label: string; value: StatusFilter }[] = [
  { label: "All Orders", value: "ALL" },
  { label: "Placed", value: "PLACED" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const statusStyles: Record<OrderStatus, string> = {
  PLACED: "bg-amber-50 text-amber-700",
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-indigo-50 text-indigo-700",
  SHIPPED: "bg-blue-50 text-blue-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const statusLabels: Record<OrderStatus, string> = {
  PLACED: "New Order",
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

function formatPrice(amount: number) {
  return `৳ ${Number(amount || 0).toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getNextActions(status: OrderStatus): {
  label: string;
  nextStatus: OrderStatus;
  icon: typeof Check;
  className: string;
}[] {
  switch (status) {
    case "PLACED":
    case "PENDING":
      return [
        {
          label: "Confirm Order",
          nextStatus: "CONFIRMED",
          icon: Check,
          className: "bg-[#172B3A] text-white hover:bg-[#263F50]",
        },
        {
          label: "Cancel Order",
          nextStatus: "CANCELLED",
          icon: XCircle,
          className:
            "border border-red-200 bg-white text-red-600 hover:bg-red-50",
        },
      ];

    case "CONFIRMED":
      return [
        {
          label: "Mark as Shipped",
          nextStatus: "SHIPPED",
          icon: Truck,
          className: "bg-[#172B3A] text-white hover:bg-[#263F50]",
        },
        {
          label: "Cancel Order",
          nextStatus: "CANCELLED",
          icon: XCircle,
          className:
            "border border-red-200 bg-white text-red-600 hover:bg-red-50",
        },
      ];

    case "SHIPPED":
      return [
        {
          label: "Mark as Delivered",
          nextStatus: "DELIVERED",
          icon: PackageCheck,
          className: "bg-emerald-600 text-white hover:bg-emerald-700",
        },
      ];

    default:
      return [];
  }
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<string | null>(null);

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getSellerOrders(1, 50, filter);

        setOrders(response.data.orders || []);
      } catch (err) {
        console.error("Fetch seller orders error:", err);

        const message =
          err instanceof Error ? err.message : "Unable to load seller orders.";

        setError(message);

        if (showRefresh) {
          toast.error(message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return orders;

    return orders.filter((order) => {
      return (
        order.orderNumber?.toLowerCase().includes(term) ||
        order.product?.title?.toLowerCase().includes(term) ||
        order.deliveryInfo?.fullName?.toLowerCase().includes(term) ||
        order.deliveryInfo?.phone?.toLowerCase().includes(term)
      );
    });
  }, [orders, search]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      new: orders.filter((order) =>
        ["PLACED", "PENDING"].includes(order.status),
      ).length,
      active: orders.filter((order) =>
        ["CONFIRMED", "SHIPPED"].includes(order.status),
      ).length,
      delivered: orders.filter((order) => order.status === "DELIVERED").length,
    };
  }, [orders]);

  const handleViewDetails = async (order: BuyerOrder) => {
    if (expandedOrder === order.id) {
      setExpandedOrder(null);
      return;
    }

    setExpandedOrder(order.id);

    try {
      setDetailsLoading(order.id);

      const response = await getSellerOrderById(order.id);

      setOrders((current) =>
        current.map((item) => (item.id === order.id ? response.data : item)),
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to load order details.",
      );
    } finally {
      setDetailsLoading(null);
    }
  };

  const handleStatusUpdate = async (
    order: BuyerOrder,
    nextStatus: OrderStatus,
  ) => {
    const confirmationMessages: Partial<Record<OrderStatus, string>> = {
      CONFIRMED: "Confirm this order?",
      SHIPPED: "Mark this order as shipped?",
      DELIVERED: "Mark this order as delivered?",
      CANCELLED: "Are you sure you want to cancel this order?",
    };

    const confirmation = confirmationMessages[nextStatus];

    if (confirmation && !window.confirm(confirmation)) {
      return;
    }

    try {
      setUpdatingOrder(order.id);

      const response = await updateSellerOrderStatus(order.id, nextStatus);

      setOrders((current) =>
        current.map((item) => (item.id === order.id ? response.data : item)),
      );

      toast.success(response.message || "Order status updated.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update order status.",
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
            Sales Management
          </p>

          <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Orders & Sales
          </h1>

          <p className="mt-2 text-sm text-[#65717A]">
            Manage customer orders and keep buyers updated.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders(true)}
          disabled={loading || refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-4 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh Orders
        </button>
      </section>

      {/* Summary */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
            <ShoppingBag size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : counts.total}
          </p>
          <p className="mt-1 text-xs text-[#899198]">Total Orders</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock3 size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : counts.new}
          </p>
          <p className="mt-1 text-xs text-[#899198]">New Orders</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Truck size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : counts.active}
          </p>
          <p className="mt-1 text-xs text-[#899198]">In Progress</p>
        </div>

        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <PackageCheck size={19} />
          </div>
          <p className="mt-4 text-2xl font-bold text-[#172B3A]">
            {loading ? "—" : counts.delivered}
          </p>
          <p className="mt-1 text-xs text-[#899198]">Delivered</p>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="space-y-4 rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-heading text-base font-bold text-[#172B3A]">
              Customer Orders
            </h2>
            <p className="mt-1 text-xs text-[#899198]">
              {filteredOrders.length} order(s) found
            </p>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899198]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, product, buyer..."
              className="h-10 w-full rounded-xl border border-[#E2E0D8] bg-[#FAFAF8] pl-9 pr-3 text-xs text-[#172B3A] outline-none transition placeholder:text-[#A0A9AE] focus:border-[#172B3A]"
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                filter === item.value
                  ? "bg-[#172B3A] text-white"
                  : "border border-[#E2E0D8] bg-white text-[#65717A] hover:bg-[#F6F4EE]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-[#E2E0D8] bg-white">
          <div className="flex items-center gap-3 text-sm text-[#65717A]">
            <LoaderCircle size={20} className="animate-spin" />
            Loading customer orders...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle size={30} className="mx-auto text-red-500" />
          <p className="mt-3 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="mt-4 rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="rounded-2xl border border-[#E2E0D8] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B]/30 text-[#172B3A]">
            <ShoppingBag size={28} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-bold text-[#172B3A]">
            {search || filter !== "ALL"
              ? "No matching orders"
              : "No customer orders yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#65717A]">
            {search || filter !== "ALL"
              ? "Try changing your search or selected status filter."
              : "When a buyer places an order for one of your products, it will appear here."}
          </p>

          {(search || filter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("ALL");
              }}
              className="mt-5 rounded-xl bg-[#172B3A] px-5 py-3 text-xs font-bold text-white"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Order List */}
      {!loading && !error && filteredOrders.length > 0 && (
        <section className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            const actions = getNextActions(order.status);
            const isUpdating = updatingOrder === order.id;
            const isLoadingDetails = detailsLoading === order.id;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white"
              >
                {/* Order Header */}
                <div className="flex flex-col justify-between gap-3 border-b border-[#EAE8E0] p-4 sm:flex-row sm:items-center sm:px-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#899198]">
                      Order Number
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#172B3A]">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-[#899198]">
                      <CalendarDays className="mr-1 inline" size={13} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-bold ${
                      statusStyles[order.status] || statusStyles.PLACED
                    }`}
                  >
                    {statusLabels[order.status] || order.status}
                  </span>
                </div>

                {/* Main Order Content */}
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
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
                    <h3 className="line-clamp-2 text-sm font-bold text-[#172B3A]">
                      {order.product?.title || "ReLoop Product"}
                    </h3>
                    <p className="mt-1 text-xs text-[#899198]">
                      {order.product?.categoryName || "Marketplace"} ·{" "}
                      {order.product?.condition || "Used"}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-[#65717A]">
                      <UserRound size={13} />
                      {order.deliveryInfo?.fullName ||
                        order.buyerName ||
                        "Buyer"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="sm:text-right">
                      <p className="text-[10px] text-[#899198]">Order Amount</p>
                      <p className="mt-1 text-base font-bold text-[#172B3A]">
                        {formatPrice(order.totalAmount)}
                      </p>
                      <p className="mt-1 text-[10px] text-[#899198]">
                        Cash on Delivery
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleViewDetails(order)}
                      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#E2E0D8] px-3 text-xs font-bold text-[#172B3A] transition hover:bg-[#F6F4EE]"
                    >
                      {isLoadingDetails ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : isExpanded ? (
                        <>
                          Hide Details
                          <ChevronUp size={14} />
                        </>
                      ) : (
                        <>
                          View Details
                          <ChevronDown size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-[#EAE8E0] bg-[#FAFAF8] p-4 sm:p-5">
                    <div className="grid gap-5 lg:grid-cols-2">
                      {/* Buyer Information */}
                      <div className="rounded-xl border border-[#E2E0D8] bg-white p-4">
                        <div className="flex items-center gap-2">
                          <UserRound size={17} className="text-[#E47B5D]" />
                          <h4 className="text-sm font-bold text-[#172B3A]">
                            Buyer Information
                          </h4>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                          <div>
                            <p className="text-[#899198]">Full Name</p>
                            <p className="mt-1 font-semibold text-[#172B3A]">
                              {order.deliveryInfo?.fullName ||
                                order.buyerName ||
                                "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[#899198]">Phone Number</p>
                            <p className="mt-1 flex items-center gap-2 font-semibold text-[#172B3A]">
                              <Phone size={13} />
                              {order.deliveryInfo?.phone || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[#899198]">Email</p>
                            <p className="mt-1 break-all font-semibold text-[#172B3A]">
                              {order.buyerEmail || "Not provided"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Delivery Information */}
                      <div className="rounded-xl border border-[#E2E0D8] bg-white p-4">
                        <div className="flex items-center gap-2">
                          <MapPin size={17} className="text-[#E47B5D]" />
                          <h4 className="text-sm font-bold text-[#172B3A]">
                            Delivery Address
                          </h4>
                        </div>

                        <div className="mt-4 space-y-2 text-xs text-[#65717A]">
                          <p className="font-semibold text-[#172B3A]">
                            {order.deliveryInfo?.address || "N/A"}
                          </p>
                          <p>
                            {order.deliveryInfo?.city || ""}
                            {order.deliveryInfo?.postalCode
                              ? `, ${order.deliveryInfo.postalCode}`
                              : ""}
                          </p>
                          {order.deliveryInfo?.note && (
                            <p className="rounded-lg bg-[#F6F4EE] p-3 leading-5">
                              Note: {order.deliveryInfo.note}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#E2E0D8] bg-white p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs font-bold text-[#172B3A]">
                          Payment Summary
                        </p>
                        <p className="mt-1 text-xs text-[#899198]">
                          Payment: Cash on Delivery · Status:{" "}
                          {order.paymentStatus || "PENDING"}
                        </p>
                      </div>

                      <p className="text-lg font-bold text-[#172B3A]">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                    {/* Actions */}
                    {actions.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {actions.map((action) => {
                          const ActionIcon = action.icon;

                          return (
                            <button
                              key={action.nextStatus}
                              type="button"
                              disabled={isUpdating}
                              onClick={() =>
                                void handleStatusUpdate(
                                  order,
                                  action.nextStatus,
                                )
                              }
                              className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${action.className}`}
                            >
                              {isUpdating ? (
                                <LoaderCircle
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : (
                                <ActionIcon size={14} />
                              )}
                              {action.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {actions.length === 0 && (
                      <p className="mt-4 rounded-xl bg-[#F6F4EE] px-4 py-3 text-xs text-[#65717A]">
                        {order.status === "DELIVERED"
                          ? "This order has been successfully delivered."
                          : "This order has been cancelled."}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
