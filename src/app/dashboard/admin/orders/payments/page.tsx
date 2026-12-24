"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Loader2,
  CreditCard,
  CheckCircle2,
  Clock3,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminPayments,
  getAdminPaymentById,
  getAdminOrderSummary,
  type AdminPayment,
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

function money(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function date(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PaymentBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  const styles: Record<string, string> = {
    PAID: "bg-green-50 text-green-700",
    PENDING: "bg-orange-50 text-orange-700",
    FAILED: "bg-red-50 text-red-700",
    REFUNDED: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [summary, setSummary] = useState<AdminOrderSummary | null>(null);
  const [pagination, setPagination] =
    useState<AdminPagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(
    null,
  );
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchPayments = useCallback(
    async (page = 1) => {
      setLoading(true);

      try {
        const result = await getAdminPayments({
          page,
          limit: 10,
          search,
          status,
        });

        setPayments(result.payments);
        setPagination(result.pagination);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load payments",
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status],
  );

  const fetchSummary = useCallback(async () => {
    try {
      setSummary(await getAdminOrderSummary());
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load payment summary",
      );
    }
  }, []);

  useEffect(() => {
    void fetchPayments(1);
  }, [fetchPayments]);

  useEffect(() => {
    void fetchSummary();
  }, [fetchSummary]);

  async function openPaymentDetails(paymentId: string) {
    setDetailsLoading(true);
    setSelectedPayment(null);

    try {
      setSelectedPayment(await getAdminPaymentById(paymentId));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load transaction",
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
            Payment Transactions
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Review payment records and transaction information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void fetchPayments(pagination.page);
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
          title="Total Transactions"
          value={String(summary?.payments.total ?? 0)}
          icon={CreditCard}
        />
        <SummaryCard
          title="Successful Payments"
          value={String(summary?.payments.paid ?? 0)}
          icon={CheckCircle2}
        />
        <SummaryCard
          title="Pending Payments"
          value={String(summary?.payments.pending ?? 0)}
          icon={Clock3}
        />
        <SummaryCard
          title="Failed Payments"
          value={String(summary?.payments.failed ?? 0)}
          icon={XCircle}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#eae8df] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#eae8df] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#172B3A]">
              All Transactions
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Search transactions and filter by payment status.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search transaction..."
                className="w-full rounded-xl border border-[#eae8df] bg-[#FAFAF8] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#172B3A] sm:w-64"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-xl border border-[#eae8df] bg-[#FAFAF8] px-3 py-2.5 text-sm outline-none focus:border-[#172B3A]"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3">
            <Loader2 size={26} className="animate-spin text-[#172B3A]" />
            <span className="text-sm text-gray-500">
              Loading transactions...
            </span>
          </div>
        ) : payments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <CreditCard size={32} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-[#172B3A]">
              No Transactions Found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try another search or payment status.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#F6F4EE] text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f0eee8]">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-[#FCFCFA]">
                      <td className="max-w-44 px-5 py-4">
                        <p className="truncate text-xs font-medium text-[#172B3A]">
                          {payment.transactionId || payment.id}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#172B3A]">
                        {payment.orderNumber || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[#172B3A]">
                          {payment.buyer.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {payment.buyer.email}
                        </p>
                      </td>
                      <td className="max-w-40 truncate px-5 py-4 text-sm text-[#172B3A]">
                        {payment.product.title}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-[#172B3A]">
                        {money(payment.amount, payment.currency)}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-600">
                        {payment.method}
                      </td>
                      <td className="px-5 py-4">
                        <PaymentBadge status={payment.status} />
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {date(payment.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => void openPaymentDetails(payment.id)}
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
              {payments.map((payment) => (
                <div key={payment.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-xs font-semibold text-[#172B3A]">
                        {payment.transactionId || payment.id}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {payment.buyer.name}
                      </p>
                    </div>
                    <PaymentBadge status={payment.status} />
                  </div>

                  <p className="text-sm font-semibold text-[#172B3A]">
                    {money(payment.amount, payment.currency)}
                  </p>

                  <button
                    type="button"
                    onClick={() => void openPaymentDetails(payment.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F6F4EE] py-2.5 text-xs font-semibold text-[#172B3A]"
                  >
                    <Eye size={14} />
                    View Transaction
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
              of {pagination.total} transactions
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => void fetchPayments(pagination.page - 1)}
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
                onClick={() => void fetchPayments(pagination.page + 1)}
                className="rounded-lg border border-[#eae8df] bg-white p-2 disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(detailsLoading || selectedPayment) && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#eae8df] p-5">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                  Transaction Details
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Payment record information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-[#F6F4EE]"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-52 items-center justify-center">
                <Loader2 size={28} className="animate-spin text-[#172B3A]" />
              </div>
            ) : selectedPayment ? (
              <div className="space-y-5 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#172B3A]">
                    Payment Status
                  </p>
                  <PaymentBadge status={selectedPayment.status} />
                </div>

                <div className="rounded-xl bg-[#F6F4EE] p-4">
                  <p className="text-xs text-gray-500">Transaction ID</p>
                  <p className="mt-2 break-all text-sm font-semibold text-[#172B3A]">
                    {selectedPayment.transactionId || "Not available"}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Buyer</p>
                    <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                      {selectedPayment.buyer.name}
                    </p>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      {selectedPayment.buyer.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Seller</p>
                    <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                      {selectedPayment.seller.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Order Number</p>
                    <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                      {selectedPayment.orderNumber || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Payment Method</p>
                    <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                      {selectedPayment.method}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#eae8df] pt-4">
                  <p className="text-xs text-gray-500">Product</p>
                  <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                    {selectedPayment.product.title}
                  </p>
                </div>

                <div className="border-t border-[#eae8df] pt-4">
                  <p className="text-xs text-gray-500">Paid At</p>
                  <p className="mt-1 text-sm text-[#172B3A]">
                    {date(selectedPayment.paidAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#eae8df] pt-4">
                  <span className="text-sm font-semibold text-gray-500">
                    Transaction Amount
                  </span>
                  <span className="text-xl font-bold text-[#172B3A]">
                    {money(selectedPayment.amount, selectedPayment.currency)}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-[#eae8df] bg-white p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
        <Icon size={21} />
      </div>
      <p className="mt-4 text-sm text-gray-500">{title}</p>
      <h3 className="mt-1 text-2xl font-bold text-[#172B3A]">{value}</h3>
    </div>
  );
}
