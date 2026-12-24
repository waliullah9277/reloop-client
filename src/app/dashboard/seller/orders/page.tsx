"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  getSellerOrders,
  getSellerOrderById,
  updateSellerOrderStatus,
  type BuyerOrder,
  type OrderStatus,
} from "@/services/order.service";

type StatusFilter =
  | "ALL"
  | "PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type OrderStatusAction = "CONFIRMED" | "SHIPPED" | "CANCELLED";

type ConfirmationState = {
  orderId: string;
  status: OrderStatusAction;
};

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All Orders", value: "ALL" },
  { label: "New", value: "PLACED" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function formatPrice(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(date: string) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: OrderStatus) {
  switch (status) {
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

function getStatusLabel(status: OrderStatus) {
  if (status === "PLACED" || status === "PENDING") return "New Order";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function getNextActions(status: OrderStatus) {
  switch (status) {
    case "PLACED":
    case "PENDING":
      return [
        { label: "Confirm Order", status: "CONFIRMED" as const },
        { label: "Cancel Order", status: "CANCELLED" as const },
      ];

    case "CONFIRMED":
      return [
        { label: "Mark as Shipped", status: "SHIPPED" as const },
        { label: "Cancel Order", status: "CANCELLED" as const },
      ];

    default:
      return [];
  }
}

function getConfirmationContent(status: OrderStatusAction) {
  switch (status) {
    case "CONFIRMED":
      return {
        title: "Confirm this order?",
        description:
          "Are you sure you want to confirm this customer's order? The order status will be updated to Confirmed.",
        buttonLabel: "Yes, Confirm Order",
        iconClass: "bg-blue-100 text-blue-700",
        buttonClass: "bg-[#D7F36B] text-[#172B3A] hover:bg-[#c8e75c]",
      };

    case "SHIPPED":
      return {
        title: "Mark order as shipped?",
        description:
          "Confirm that this product has been shipped. The buyer will be able to track the updated order status.",
        buttonLabel: "Yes, Mark as Shipped",
        iconClass: "bg-violet-100 text-violet-700",
        buttonClass: "bg-[#172B3A] text-white hover:bg-[#263F50]",
      };

    case "CANCELLED":
      return {
        title: "Cancel this order?",
        description:
          "Are you sure you want to cancel this order? Please review the order details before continuing.",
        buttonLabel: "Yes, Cancel Order",
        iconClass: "bg-red-100 text-red-700",
        buttonClass: "bg-red-600 text-white hover:bg-red-700",
      };
  }
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Custom confirmation Dialog state
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(
    null,
  );

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await getSellerOrders(
          1,
          50,
          filter === "ALL" ? undefined : filter,
        );

        setOrders(response.data.orders || []);
      } catch (error) {
        console.error("Failed to load seller orders:", error);

        toast.error(
          error instanceof Error ? error.message : "Failed to load orders.",
        );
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
    const keyword = search.trim().toLowerCase();

    if (!keyword) return orders;

    return orders.filter((order) => {
      const orderNumber = order.orderNumber || "";
      const productName = order.product?.title || "";
      const buyerName = order.deliveryInfo?.fullName || order.buyerName || "";
      const buyerPhone = order.deliveryInfo?.phone || "";

      return (
        orderNumber.toLowerCase().includes(keyword) ||
        productName.toLowerCase().includes(keyword) ||
        buyerName.toLowerCase().includes(keyword) ||
        buyerPhone.toLowerCase().includes(keyword)
      );
    });
  }, [orders, search]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      newOrders: orders.filter(
        (order) => order.status === "PLACED" || order.status === "PENDING",
      ).length,
      inProgress: orders.filter(
        (order) => order.status === "CONFIRMED" || order.status === "SHIPPED",
      ).length,
      delivered: orders.filter((order) => order.status === "DELIVERED").length,
    };
  }, [orders]);

  // Open confirmation Dialog
  const requestStatusUpdate = (orderId: string, status: OrderStatusAction) => {
    setConfirmation({
      orderId,
      status,
    });
  };

  // Execute the action only after user confirms in Dialog
  const handleStatusUpdate = async () => {
    if (!confirmation || updatingOrder) return;

    const { orderId, status } = confirmation;

    try {
      setUpdatingOrder(orderId);

      await updateSellerOrderStatus(orderId, status);

      toast.success(
        status === "CONFIRMED"
          ? "Order confirmed successfully."
          : status === "SHIPPED"
            ? "Order marked as shipped."
            : "Order cancelled successfully.",
      );

      // Close Dialog after successful update
      setConfirmation(null);

      await fetchOrders(true);
    } catch (error) {
      console.error("Failed to update order:", error);

      toast.error(
        error instanceof Error ? error.message : "Could not update order.",
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleViewDetails = async (orderId: string) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
      setSelectedOrder(null);
      return;
    }

    try {
      setDetailsLoading(true);
      setExpandedOrder(orderId);

      const response = await getSellerOrderById(orderId);

      setSelectedOrder(response.data.id);
    } catch (error) {
      console.error("Failed to load order details:", error);

      toast.error("Could not load order details.");
      setExpandedOrder(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const getCurrentOrder = (orderId: string) => {
    return orders.find((order) => order.id === orderId);
  };

  const confirmationOrder = confirmation
    ? getCurrentOrder(confirmation.orderId)
    : undefined;

  const isConfirming = Boolean(
    confirmation && updatingOrder === confirmation.orderId,
  );

  const confirmationContent = confirmation
    ? getConfirmationContent(confirmation.status)
    : null;

  return (
    <div className="min-h-screen space-y-7 bg-[#F6F4EE] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#73808A]">
            <ShoppingBag size={16} />
            Seller Dashboard
            <span>/</span>
            Orders
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl">
            Orders & Sales
          </h1>

          <p className="mt-2 text-sm text-[#73808A]">
            Manage customer orders and keep track of deliveries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#DCE1DA] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F0F2EA] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={stats.total}
          icon={<ShoppingBag size={21} />}
          iconClass="bg-[#E8EDF0] text-[#172B3A]"
        />

        <StatCard
          title="New Orders"
          value={stats.newOrders}
          icon={<Clock size={21} />}
          iconClass="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={<Truck size={21} />}
          iconClass="bg-violet-100 text-violet-700"
        />

        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon={<PackageCheck size={21} />}
          iconClass="bg-emerald-100 text-emerald-700"
        />
      </div>

      {/* Orders section */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E5DC] bg-white shadow-sm">
        <div className="border-b border-[#ECEDE6] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#172B3A]">
                Customer Orders
              </h2>

              <p className="mt-1 text-sm text-[#87919A]">
                Review and manage orders placed by customers.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA3A9]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, product, buyer..."
                className="w-full rounded-xl border border-[#E3E6DF] bg-[#FAFAF7] py-2.5 pl-10 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A1A9AE] focus:border-[#172B3A]"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === item.value
                    ? "bg-[#172B3A] text-white"
                    : "bg-[#F1F2EC] text-[#687680] hover:bg-[#E7EAE1]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-[#172B3A]" />
            <p className="text-sm text-[#87919A]">Loading your orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1F2EC] text-[#87919A]">
              <Package size={30} />
            </div>

            <h3 className="text-lg font-bold text-[#172B3A]">
              {search || filter !== "ALL"
                ? "No matching orders"
                : "No orders yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#87919A]">
              {search || filter !== "ALL"
                ? "Try changing your search or selected filter."
                : "When customers purchase your products, their orders will appear here."}
            </p>

            {(search || filter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("ALL");
                }}
                className="mt-4 text-sm font-semibold text-[#172B3A] underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#ECEDE6]">
            {filteredOrders.map((order) => {
              const actions = getNextActions(order.status);
              const isExpanded = expandedOrder === order.id;
              const isUpdating = updatingOrder === order.id;

              return (
                <div
                  key={order.id}
                  className="p-5 transition hover:bg-[#FEFEFC] sm:p-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    {/* Product and order information */}
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F1F2EC]">
                        {order.product?.image ? (
                          <img
                            src={order.product.image}
                            alt={order.product.title || "Product"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#9AA3A9]">
                            <Package size={28} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#172B3A]">
                            #{order.orderNumber || order.id.slice(-8)}
                          </span>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(order.status)}`}
                          >
                            {getStatusLabel(order.status)}
                          </span>
                        </div>

                        <h3 className="truncate text-base font-bold text-[#172B3A]">
                          {order.product?.title || "Product"}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#87919A]">
                          <span className="inline-flex items-center gap-1">
                            <User size={13} />
                            {order.deliveryInfo?.fullName ||
                              order.buyerName ||
                              "Customer"}
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={13} />
                            {formatDate(order.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-bold text-[#172B3A]">
                          {formatPrice(order.totalAmount, order.currency)}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                      <button
                        type="button"
                        onClick={() => void handleViewDetails(order.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F1F2EC]"
                      >
                        {isExpanded ? "Hide Details" : "View Details"}

                        {isExpanded ? (
                          <ChevronUp size={15} />
                        ) : (
                          <ChevronDown size={15} />
                        )}
                      </button>

                      {actions.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            requestStatusUpdate(order.id, action.status)
                          }
                          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            action.status === "CANCELLED"
                              ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                              : action.status === "SHIPPED"
                                ? "bg-[#172B3A] text-white hover:bg-[#263F50]"
                                : "bg-[#D7F36B] text-[#172B3A] hover:bg-[#c8e75c]"
                          }`}
                        >
                          {isUpdating ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : action.status === "CONFIRMED" ? (
                            <CheckCircle2 size={14} />
                          ) : action.status === "SHIPPED" ? (
                            <Truck size={14} />
                          ) : (
                            <XCircle size={14} />
                          )}

                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="mt-5 rounded-2xl border border-[#E8EAE2] bg-[#FAFAF7] p-4 sm:p-5">
                      {detailsLoading && selectedOrder !== order.id ? (
                        <div className="flex items-center justify-center gap-2 py-6 text-sm text-[#87919A]">
                          <Loader2 size={18} className="animate-spin" />
                          Loading order details...
                        </div>
                      ) : (
                        <OrderDetails
                          order={getCurrentOrder(order.id) || order}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredOrders.length > 0 && (
          <div className="border-t border-[#ECEDE6] px-5 py-4 text-xs text-[#87919A] sm:px-6">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        )}
      </section>

      {/* Seller delivery responsibility note */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#DCE5C4] bg-[#F4F8E9] p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-[#647C2D]" />

        <div>
          <p className="text-sm font-bold text-[#34451B]">
            Delivery confirmation
          </p>

          <p className="mt-1 text-xs leading-5 text-[#66754B]">
            Once you mark an order as shipped, the buyer will confirm delivery
            after receiving the product. You cannot mark an order as delivered
            from the seller dashboard.
          </p>
        </div>
      </div>

      {/* Order Status Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open && !isConfirming) {
            setConfirmation(null);
          }
        }}
      >
        <DialogContent className="rounded-2xl border border-[#E5E5DC] bg-white p-6 shadow-2xl sm:max-w-[440px]">
          {confirmation && confirmationContent && (
            <>
              <DialogHeader className="text-left">
                <div
                  className={`mb-2 flex h-14 w-14 items-center justify-center rounded-2xl ${confirmationContent.iconClass}`}
                >
                  {confirmation.status === "CONFIRMED" ? (
                    <CheckCircle2 size={26} />
                  ) : confirmation.status === "SHIPPED" ? (
                    <Truck size={26} />
                  ) : (
                    <XCircle size={26} />
                  )}
                </div>

                <DialogTitle className="text-xl font-bold text-[#172B3A]">
                  {confirmationContent.title}
                </DialogTitle>

                <DialogDescription className="text-sm leading-6 text-[#73808A]">
                  {confirmationContent.description}
                </DialogDescription>
              </DialogHeader>

              {/* Selected Order Information */}
              {confirmationOrder && (
                <div className="my-2 rounded-xl border border-[#E8EAE2] bg-[#F6F4EE] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#87919A]">
                    Order Information
                  </p>

                  <p className="mt-2 text-sm font-bold text-[#172B3A]">
                    {confirmationOrder.product?.title || "Product"}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#87919A]">Order ID</span>

                    <span className="font-semibold text-[#344451]">
                      #
                      {confirmationOrder.orderNumber ||
                        confirmationOrder.id.slice(-8)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#87919A]">Total Amount</span>

                    <span className="font-bold text-[#172B3A]">
                      {formatPrice(
                        confirmationOrder.totalAmount,
                        confirmationOrder.currency,
                      )}
                    </span>
                  </div>
                </div>
              )}

              <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => setConfirmation(null)}
                  className="inline-flex items-center justify-center rounded-xl border border-[#DCE1DA] bg-white px-5 py-3 text-sm font-semibold text-[#344451] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Go Back
                </button>

                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => void handleStatusUpdate()}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${confirmationContent.buttonClass}`}
                >
                  {isConfirming && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {isConfirming
                    ? "Please wait..."
                    : confirmationContent.buttonLabel}
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#87919A]">{title}</p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-[#172B3A]">
        {value}
      </p>
    </div>
  );
}

function OrderDetails({ order }: { order: BuyerOrder }) {
  const delivery = order.deliveryInfo;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Buyer information */}
      <div>
        <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#172B3A]">
          <User size={16} />
          Buyer & Delivery Information
        </h4>

        <div className="space-y-3 text-sm">
          <DetailRow
            icon={<User size={15} />}
            label="Full Name"
            value={delivery?.fullName || order.buyerName || "N/A"}
          />

          <DetailRow
            icon={<Phone size={15} />}
            label="Phone"
            value={delivery?.phone || "N/A"}
          />

          <DetailRow
            icon={<MapPin size={15} />}
            label="Address"
            value={
              [delivery?.address, delivery?.city, delivery?.postalCode]
                .filter(Boolean)
                .join(", ") || "N/A"
            }
          />

          {delivery?.note && (
            <DetailRow
              icon={<AlertCircle size={15} />}
              label="Delivery Note"
              value={delivery.note}
            />
          )}
        </div>
      </div>

      {/* Payment information */}
      <div>
        <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#172B3A]">
          <Package size={16} />
          Order Summary
        </h4>

        <div className="space-y-3 text-sm">
          <DetailRow label="Product" value={order.product?.title || "N/A"} />

          <DetailRow label="Quantity" value={String(order.quantity || 1)} />

          <DetailRow
            label="Unit Price"
            value={formatPrice(order.unitPrice, order.currency)}
          />

          <DetailRow
            label="Payment Method"
            value={order.paymentMethod || "COD"}
          />

          <DetailRow
            label="Payment Status"
            value={order.paymentStatus || "PENDING"}
          />

          <div className="flex items-center justify-between border-t border-[#E3E6DF] pt-3">
            <span className="font-bold text-[#172B3A]">Total Amount</span>

            <span className="text-base font-bold text-[#172B3A]">
              {formatPrice(order.totalAmount, order.currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="flex shrink-0 items-center gap-2 text-[#87919A]">
        {icon}
        {label}
      </span>

      <span className="max-w-[65%] break-words text-right font-medium text-[#344451]">
        {value}
      </span>
    </div>
  );
}
