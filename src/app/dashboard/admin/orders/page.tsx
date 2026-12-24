"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Loader2,
  ShoppingBag,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminOrders,
  getAdminOrderById,
  getAdminOrderSummary,
  type AdminOrder,
  type AdminOrderSummary,
  type AdminPagination,
} from "@/services/admin-orders.service";

const initialPagination: AdminPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function formatMoney(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  const styles: Record<string, string> = {
    PAID: "bg-green-50 text-green-700",
    DELIVERED: "bg-green-50 text-green-700",
    CONFIRMED: "bg-blue-50 text-blue-700",
    SHIPPED: "bg-indigo-50 text-indigo-700",
    PENDING: "bg-orange-50 text-orange-700",
    PLACED: "bg-blue-50 text-blue-700",
    FAILED: "bg-red-50 text-red-700",
    CANCELLED: "bg-red-50 text-red-700",
    REFUNDED: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-500">{title}</p>
      <h3 className="mt-1 text-2xl font-bold text-[#172B3A]">{value}</h3>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [summary, setSummary] = useState<AdminOrderSummary | null>(null);
  const [pagination, setPagination] =
    useState<AdminPagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchOrders = useCallback(
    async (page = 1) => {
      setLoading(true);

      try {
        const result = await getAdminOrders({
          page,
          limit: 10,
          search,
          status,
          paymentStatus,
        });

        setOrders(result.orders);
        setPagination(result.pagination);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load orders",
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status, paymentStatus],
  );

  const fetchSummary = useCallback(async () => {
    try {
      const result = await getAdminOrderSummary();
      setSummary(result);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load summary",
      );
    }
  }, []);

  useEffect(() => {
    void fetchOrders(1);
  }, [fetchOrders]);

  useEffect(() => {
    void fetchSummary();
  }, [fetchSummary]);

  async function openOrderDetails(orderId: string) {
    setDetailsLoading(true);
    setSelectedOrder(null);

    try {
      const result = await getAdminOrderById(orderId);
      setSelectedOrder(result);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load order",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
            Orders Management
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Monitor marketplace orders and their payment status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void fetchOrders(pagination.page);
            void fetchSummary();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] hover:bg-[#F6F4EE] disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Orders"
          value={String(summary?.orders.total ?? 0)}
          icon={ShoppingBag}
          description="All marketplace orders"
        />
        <SummaryCard
          title="Paid Orders"
          value={String(summary?.orders.paid ?? 0)}
          icon={CheckCircle2}
          description="Successfully paid orders"
        />
        <SummaryCard
          title="Cancelled Orders"
          value={String(summary?.orders.cancelled ?? 0)}
          icon={XCircle}
          description="Cancelled marketplace orders"
        />
        <SummaryCard
          title="Total Revenue"
          value={formatMoney(summary?.revenue ?? 0, summary?.currency)}
          icon={CreditCard}
          description="Revenue from paid transactions"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#eae8df] bg-white">
        <div className="space-y-4 border-b border-[#eae8df] p-5">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#172B3A]">
              All Orders
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Search orders and filter by order or payment status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, buyer, seller..."
                className="w-full rounded-xl border border-[#eae8df] bg-[#FAFAF8] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#172B3A]"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-xl border border-[#eae8df] bg-[#FAFAF8] px-3 py-2.5 text-sm outline-none focus:border-[#172B3A]"
            >
              <option value="ALL">All Order Statuses</option>
              <option value="PLACED">Placed</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value)}
              className="rounded-xl border border-[#eae8df] bg-[#FAFAF8] px-3 py-2.5 text-sm outline-none focus:border-[#172B3A]"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[#172B3A]" size={26} />
            <span className="text-sm text-gray-500">Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <ShoppingBag size={32} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-[#172B3A]">
              No Orders Found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-[#F6F4EE] text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f0eee8]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FCFCFA]">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[#172B3A]">
                          {order.orderNumber}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[#172B3A]">
                          {order.buyer.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.buyer.email}
                        </p>
                      </td>
                      <td className="max-w-48 px-5 py-4">
                        <p className="truncate text-sm text-[#172B3A]">
                          {order.product.title}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-[#172B3A]">
                        {formatMoney(order.totalAmount, order.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => void openOrderDetails(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F6F4EE] px-3 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#eae8df]"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#f0eee8] md:hidden">
              {orders.map((order) => (
                <div key={order.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#172B3A]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.buyer.name}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#172B3A]">
                      {formatMoney(order.totalAmount, order.currency)}
                    </p>
                  </div>

                  <p className="text-sm text-gray-600">{order.product.title}</p>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                  </div>

                  <button
                    type="button"
                    onClick={() => void openOrderDetails(order.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F6F4EE] py-2.5 text-xs font-semibold text-[#172B3A]"
                  >
                    <Eye size={14} />
                    View Order Details
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && pagination.total > 0 && (
          <div className="flex flex-col gap-3 border-t border-[#eae8df] bg-[#FCFCFA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Showing {(pagination.page - 1) * pagination.limit + 1} -{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total} orders
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => void fetchOrders(pagination.page - 1)}
                className="rounded-lg border border-[#eae8df] bg-white p-2 disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="px-2 text-xs font-semibold text-[#172B3A]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => void fetchOrders(pagination.page + 1)}
                className="rounded-lg border border-[#eae8df] bg-white p-2 disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(detailsLoading || selectedOrder) && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#eae8df] p-5">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                  Order Details
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Full order and payment information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-[#F6F4EE]"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-52 items-center justify-center">
                <Loader2 className="animate-spin text-[#172B3A]" size={28} />
              </div>
            ) : selectedOrder ? (
              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Order Number</p>
                    <p className="mt-1 font-bold text-[#172B3A]">
                      {selectedOrder.orderNumber}
                    </p>
                  </div>
                  <StatusBadge status={selectedOrder.status} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#F6F4EE] p-4">
                    <p className="text-xs text-gray-500">Buyer</p>
                    <p className="mt-2 text-sm font-semibold text-[#172B3A]">
                      {selectedOrder.buyer.name}
                    </p>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      {selectedOrder.buyer.email}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F6F4EE] p-4">
                    <p className="text-xs text-gray-500">Seller</p>
                    <p className="mt-2 text-sm font-semibold text-[#172B3A]">
                      {selectedOrder.seller.name}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#eae8df] p-4">
                  <p className="text-xs text-gray-500">Product</p>
                  <p className="mt-2 font-semibold text-[#172B3A]">
                    {selectedOrder.product.title}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Quantity: {selectedOrder.quantity}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Unit Price:{" "}
                    {formatMoney(
                      selectedOrder.unitPrice,
                      selectedOrder.currency,
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-[#eae8df] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#172B3A]">
                      Payment Information
                    </p>
                    <StatusBadge status={selectedOrder.paymentStatus} />
                  </div>
                  <p className="mt-3 text-sm text-gray-600">
                    Method: {selectedOrder.payment.method}
                  </p>
                  <p className="mt-2 break-all text-xs text-gray-500">
                    Transaction ID:{" "}
                    {selectedOrder.payment.transactionId || "Not available"}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Paid At: {formatDate(selectedOrder.paidAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#eae8df] pt-4">
                  <span className="text-sm font-semibold text-gray-500">
                    Total Amount
                  </span>
                  <span className="text-xl font-bold text-[#172B3A]">
                    {formatMoney(
                      selectedOrder.totalAmount,
                      selectedOrder.currency,
                    )}
                  </span>
                </div>

                <p className="text-xs text-gray-400">
                  Order created: {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
