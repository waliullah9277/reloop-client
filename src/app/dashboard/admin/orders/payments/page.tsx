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
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";

import {
  getAdminPayments,
  getAdminPaymentById,
  getAdminOrderSummary,
  refundAdminPayment,
  type AdminPayment,
  type AdminOrderSummary,
  type AdminPagination,
} from "@/services/admin-orders.service";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Textarea } from "@/components/ui/textarea";

const initialPagination: AdminPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function money(amount: number, currency = "BDT") {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(amount || 0);
  } catch {
    return `${currency.toUpperCase()} ${Number(amount || 0).toFixed(2)}`;
  }
}

function date(value: string | null) {
  if (!value) return "—";

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function dateTime(value: string | null) {
  if (!value) return "—";

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PaymentBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  const styles: Record<string, string> = {
    PAID: "bg-green-50 text-green-700",
    PENDING: "bg-orange-50 text-orange-700",
    FAILED: "bg-red-50 text-red-700",
    REFUNDING: "bg-amber-50 text-amber-700",
    REFUND_PENDING: "bg-amber-50 text-amber-700",
    REFUNDED: "bg-purple-50 text-purple-700",
  };

  const labels: Record<string, string> = {
    REFUNDING: "REFUNDING",
    REFUND_PENDING: "REFUND PENDING",
    REFUNDED: "REFUNDED",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {labels[normalized] || normalized}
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

  const [refundTarget, setRefundTarget] = useState<AdminPayment | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refunding, setRefunding] = useState(false);

  // ==========================================
  // FETCH PAYMENTS
  // ==========================================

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

  // ==========================================
  // FETCH SUMMARY
  // ==========================================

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

  // ==========================================
  // REFRESH
  // ==========================================

  function handleRefresh() {
    void fetchPayments(pagination.page);
    void fetchSummary();
  }

  // ==========================================
  // PAYMENT DETAILS
  // ==========================================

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

  // ==========================================
  // OPEN REFUND DIALOG
  // ==========================================

  function openRefundDialog(payment: AdminPayment) {
    if (!payment.isRefundable || payment.status !== "PAID") {
      toast.error("This payment is not eligible for a refund.");
      return;
    }

    setSelectedPayment(null);
    setRefundTarget(payment);
    setRefundReason("");
  }

  // ==========================================
  // SUBMIT REFUND
  // ==========================================

  async function handleRefund() {
    if (!refundTarget) return;

    const reason = refundReason.trim();

    if (reason.length < 5) {
      toast.error("Please enter a refund reason with at least 5 characters.");
      return;
    }

    if (reason.length > 500) {
      toast.error("Refund reason cannot exceed 500 characters.");
      return;
    }

    setRefunding(true);

    try {
      const updatedPayment = await refundAdminPayment(refundTarget.id, reason);

      setPayments((currentPayments) =>
        currentPayments.map((payment) =>
          payment.id === updatedPayment.id ? updatedPayment : payment,
        ),
      );

      setRefundTarget(null);
      setRefundReason("");

      if (updatedPayment.status === "REFUNDED") {
        toast.success("Payment refunded successfully.");
      } else {
        toast.success(
          "Refund request submitted. Stripe is processing the refund.",
        );
      }

      await fetchPayments(pagination.page);
      await fetchSummary();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to process refund",
      );
    } finally {
      setRefunding(false);
    }
  }

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
            Payment Transactions
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Review transactions, payment records and manage customer refunds.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] hover:bg-[#F6F4EE] disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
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

        <SummaryCard
          title="Refunded"
          value={String(summary?.payments.refunded ?? 0)}
          icon={RotateCcw}
        />

        <SummaryCard
          title="Refund Processing"
          value={String(summary?.payments.refundPending ?? 0)}
          icon={RefreshCw}
        />
      </section>

      {/* TRANSACTIONS TABLE */}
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
              <option value="REFUNDING">Refunding</option>
              <option value="REFUND_PENDING">Refund Pending</option>
              <option value="REFUNDED">Refunded</option>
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
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1050px] text-left">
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
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f0eee8]">
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="transition hover:bg-[#FCFCFA]"
                    >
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

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => void openPaymentDetails(payment.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F6F4EE] px-3 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#eae8df]"
                          >
                            <Eye size={14} />
                            Details
                          </button>

                          {payment.isRefundable &&
                            payment.status === "PAID" && (
                              <button
                                type="button"
                                onClick={() => openRefundDialog(payment)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                              >
                                <RotateCcw size={14} />
                                Refund
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE PAYMENT CARDS */}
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

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void openPaymentDetails(payment.id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F6F4EE] py-2.5 text-xs font-semibold text-[#172B3A]"
                    >
                      <Eye size={14} />
                      Details
                    </button>

                    {payment.isRefundable && payment.status === "PAID" && (
                      <button
                        type="button"
                        onClick={() => openRefundDialog(payment)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2.5 text-xs font-semibold text-red-700"
                      >
                        <RotateCcw size={14} />
                        Refund
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* PAGINATION */}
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

      {/* PAYMENT DETAILS MODAL */}
      {(detailsLoading || selectedPayment) && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#eae8df] p-5">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                  Transaction Details
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Payment and refund information
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPayment(null);
                  setDetailsLoading(false);
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-[#F6F4EE]"
              >
                <XCircle size={19} />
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

                <div className="grid gap-4 border-t border-[#eae8df] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Created At</p>

                    <p className="mt-1 text-sm text-[#172B3A]">
                      {dateTime(selectedPayment.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Paid At</p>

                    <p className="mt-1 text-sm text-[#172B3A]">
                      {dateTime(selectedPayment.paidAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#eae8df] pt-4">
                  <span className="text-sm font-semibold text-gray-500">
                    Transaction Amount
                  </span>

                  <span className="text-xl font-bold text-[#172B3A]">
                    {money(selectedPayment.amount, selectedPayment.currency)}
                  </span>
                </div>

                {/* REFUND INFORMATION */}
                {(selectedPayment.refundStatus ||
                  selectedPayment.stripeRefundId ||
                  selectedPayment.refundReason) && (
                  <div className="space-y-4 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-[#172B3A]">
                        Refund Information
                      </h4>

                      <PaymentBadge
                        status={
                          selectedPayment.status === "REFUNDED"
                            ? "REFUNDED"
                            : selectedPayment.refundStatus || "REFUND_PENDING"
                        }
                      />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Refund ID</p>

                      <p className="mt-1 break-all text-xs font-semibold text-[#172B3A]">
                        {selectedPayment.stripeRefundId || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Refund Reason</p>

                      <p className="mt-1 text-sm text-[#172B3A]">
                        {selectedPayment.refundReason || "—"}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500">Refund Amount</p>

                        <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                          {money(
                            selectedPayment.refundAmount,
                            selectedPayment.refundCurrency ||
                              selectedPayment.currency,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Refund Date</p>

                        <p className="mt-1 text-sm text-[#172B3A]">
                          {dateTime(selectedPayment.refundedAt)}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-500">
                          Refund Requested At
                        </p>

                        <p className="mt-1 text-sm text-[#172B3A]">
                          {dateTime(selectedPayment.refundRequestedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPayment.isRefundable &&
                  selectedPayment.status === "PAID" && (
                    <button
                      type="button"
                      onClick={() => openRefundDialog(selectedPayment)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      <RotateCcw size={16} />
                      Issue Full Refund
                    </button>
                  )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* REFUND CONFIRMATION DIALOG */}
      <Dialog
        open={!!refundTarget}
        onOpenChange={(open) => {
          if (!open && !refunding) {
            setRefundTarget(null);
            setRefundReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[480px]">
          {refundTarget && (
            <>
              <DialogHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle size={23} />
                </div>

                <DialogTitle className="text-lg font-bold text-[#172B3A]">
                  Issue Full Refund?
                </DialogTitle>

                <DialogDescription className="leading-6">
                  This action will send a full refund request to Stripe. Make
                  sure the transaction is eligible before continuing.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 rounded-xl border border-[#eae8df] bg-[#F6F4EE] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">Transaction</span>

                  <span className="max-w-[210px] truncate text-xs font-semibold text-[#172B3A]">
                    {refundTarget.transactionId || refundTarget.id}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">Buyer</span>

                  <span className="text-xs font-semibold text-[#172B3A]">
                    {refundTarget.buyer.name}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">Refund Amount</span>

                  <span className="text-base font-bold text-[#172B3A]">
                    {money(refundTarget.amount, refundTarget.currency)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="refund-reason"
                  className="text-sm font-semibold text-[#172B3A]"
                >
                  Refund Reason <span className="text-red-500">*</span>
                </label>

                <Textarea
                  id="refund-reason"
                  value={refundReason}
                  onChange={(event) => setRefundReason(event.target.value)}
                  placeholder="Explain why this payment is being refunded..."
                  rows={4}
                  maxLength={500}
                  disabled={refunding}
                  className="resize-none rounded-xl border-[#eae8df] bg-white focus-visible:ring-[#172B3A]"
                />

                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    Minimum 5 and maximum 500 characters.
                  </p>

                  <p
                    className={`text-xs ${
                      refundReason.length > 500
                        ? "text-red-600"
                        : "text-gray-400"
                    }`}
                  >
                    {refundReason.length}/500
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-amber-700"
                />

                <p className="text-xs leading-5 text-amber-800">
                  Refund requests are processed through Stripe. A pending Stripe
                  refund may take additional time to complete. This action
                  cannot be repeated for the same successful payment.
                </p>
              </div>

              <DialogFooter className="mt-2 sm:flex-row">
                <button
                  type="button"
                  disabled={refunding}
                  onClick={() => {
                    setRefundTarget(null);
                    setRefundReason("");
                  }}
                  className="rounded-lg border border-[#eae8df] px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-[#F6F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    refunding ||
                    refundReason.trim().length < 5 ||
                    refundReason.trim().length > 500
                  }
                  onClick={() => void handleRefund()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {refunding ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <RotateCcw size={16} />
                      Confirm Refund
                    </>
                  )}
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==========================================
// SUMMARY CARD
// ==========================================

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
