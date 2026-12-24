"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Store,
  Mail,
  Phone,
  FileText,
  UserRound,
  Loader2,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getSellerApplications,
  updateSellerApplicationStatus,
  type SellerApplication,
  type SellerApplicationStatus,
  type SellerApplicationsPagination,
} from "@/services/admin.service";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import SellerNidDocumentViewer from "@/components/admin/seller-nid-document-viewer";

const PAGE_LIMIT = 10;

type StatusFilter = "ALL" | SellerApplicationStatus;

const emptyPagination: SellerApplicationsPagination = {
  currentPage: 1,
  limit: PAGE_LIMIT,
  totalUsers: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function formatDate(date: string | null | undefined) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  const styles = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  const Icon =
    status === "APPROVED"
      ? CheckCircle2
      : status === "REJECTED"
        ? XCircle
        : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

export default function AdminSellerApplicationsPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [pagination, setPagination] =
    useState<SellerApplicationsPagination>(emptyPagination);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [selectedApplication, setSelectedApplication] =
    useState<SellerApplication | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const [actionApplication, setActionApplication] =
    useState<SellerApplication | null>(null);

  const [actionType, setActionType] = useState<"APPROVED" | "REJECTED" | null>(
    null,
  );

  const [actionLoading, setActionLoading] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch seller accounts
  const fetchApplications = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result = await getSellerApplications({
          page,
          limit: PAGE_LIMIT,
          search: debouncedSearch,
          status: statusFilter,
        });

        setApplications(result.applications ?? []);
        setPagination(result.pagination ?? emptyPagination);
      } catch (error) {
        console.error("Failed to fetch seller accounts:", error);

        setApplications([]);
        setPagination(emptyPagination);

        toast.error("Failed to load seller accounts", {
          description: "Please check the server and try again.",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, debouncedSearch, statusFilter],
  );

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // View application details
  const handleViewDetails = (application: SellerApplication) => {
    setSelectedApplication(application);
    setDetailsOpen(true);
  };

  // Open action confirmation
  const handleOpenAction = (
    application: SellerApplication,
    status: "APPROVED" | "REJECTED",
  ) => {
    if (status === "APPROVED" && !application.hasNidDocument) {
      toast.error("Cannot approve seller without a submitted NID document.");
      return;
    }

    setActionApplication(application);
    setActionType(status);
  };

  // Approve or reject seller
  const handleConfirmAction = async () => {
    if (!actionApplication || !actionType) return;

    try {
      setActionLoading(true);

      await updateSellerApplicationStatus(actionApplication.userId, actionType);

      toast.success(
        actionType === "APPROVED"
          ? "Seller approved successfully"
          : "Seller rejected successfully",
      );

      setActionApplication(null);
      setActionType(null);

      // Refresh the current list after updating status.
      await fetchApplications();
    } catch (error) {
      console.error("Seller status update failed:", error);

      toast.error("Could not update seller status", {
        description: "Please try again.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const totalApplications = pagination.totalUsers ?? 0;
  const totalPages = pagination.totalPages ?? 0;

  const pendingOnPage = applications.filter(
    (application) => application.status === "PENDING",
  ).length;

  return (
    <div className="min-h-screen bg-[#F6F4EE] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E47B5D]">
              <Store size={16} />
              Admin Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl">
              Seller Applications
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Review seller accounts and manage approval requests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchApplications(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Seller Accounts</p>
                <h3 className="mt-2 text-2xl font-bold text-[#172B3A]">
                  {totalApplications}
                </h3>
              </div>

              <div className="rounded-xl bg-[#172B3A]/10 p-3 text-[#172B3A]">
                <Store size={22} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending on This Page</p>
                <h3 className="mt-2 text-2xl font-bold text-amber-600">
                  {pendingOnPage}
                </h3>
              </div>

              <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                <Clock size={22} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Current Page</p>
                <h3 className="mt-2 text-2xl font-bold text-[#172B3A]">
                  {pagination.currentPage || page}
                  <span className="ml-1 text-base font-medium text-gray-400">
                    / {totalPages || 1}
                  </span>
                </h3>
              </div>

              <div className="rounded-xl bg-[#D7F36B]/40 p-3 text-[#172B3A]">
                <FileText size={22} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email or business..."
              className="w-full rounded-xl border border-gray-200 bg-[#F9FAFB] py-3 pl-10 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A] focus:ring-2 focus:ring-[#172B3A]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as StatusFilter);
              setPage(1);
            }}
            className="min-w-[180px] rounded-xl border border-gray-200 bg-[#F9FAFB] px-4 py-3 text-sm font-medium text-[#172B3A] outline-none focus:border-[#172B3A]"
          >
            <option value="ALL">All Sellers</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {/* Seller Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-[#172B3A]">Seller Accounts</h2>

              <p className="mt-1 text-xs text-gray-500">
                All registered seller accounts are listed here.
              </p>
            </div>

            <span className="text-xs font-medium text-gray-500">
              {applications.length} sellers on this page
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <Loader2 size={30} className="animate-spin text-[#172B3A]" />
              <p className="text-sm text-gray-500">
                Loading seller accounts...
              </p>
            </div>
          ) : applications.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-4 rounded-2xl bg-gray-100 p-4 text-gray-400">
                <Store size={30} />
              </div>

              <h3 className="font-semibold text-[#172B3A]">
                No seller accounts found
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-500">
                No seller accounts match your current search or status filter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-[#F9FAFB]">
                    <tr className="text-xs uppercase tracking-wider text-gray-500">
                      <th className="px-5 py-4 font-semibold">Seller</th>
                      <th className="px-5 py-4 font-semibold">Business</th>
                      <th className="px-5 py-4 font-semibold">Joined Date</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {applications.map((application) => (
                      <tr
                        key={application.userId}
                        className="transition hover:bg-gray-50/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#172B3A]/10 font-bold text-[#172B3A]">
                              {application.applicant?.name
                                ?.charAt(0)
                                ?.toUpperCase() || "U"}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#172B3A]">
                                {application.applicant?.name || "Unknown"}
                              </p>

                              <p className="max-w-[200px] truncate text-xs text-gray-500">
                                {application.applicant?.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[200px] truncate text-sm font-medium text-[#172B3A]">
                            {application.businessName || "Not provided"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(application.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={application.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(application)}
                              title="View details"
                              className="rounded-lg border border-gray-200 p-2 text-[#172B3A] transition hover:bg-gray-100"
                            >
                              <Eye size={16} />
                            </button>

                            {application.status === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenAction(application, "APPROVED")
                                  }
                                  title="Approve seller"
                                  className="rounded-lg bg-green-50 p-2 text-green-700 transition hover:bg-green-100"
                                >
                                  <CheckCircle2 size={16} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenAction(application, "REJECTED")
                                  }
                                  title="Reject seller"
                                  className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                                >
                                  <XCircle size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 md:hidden">
                {applications.map((application) => (
                  <div
                    key={application.userId}
                    className="rounded-xl border border-gray-100 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#172B3A]/10 font-bold text-[#172B3A]">
                          {application.applicant?.name
                            ?.charAt(0)
                            ?.toUpperCase() || "U"}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-[#172B3A]">
                            {application.applicant?.name || "Unknown"}
                          </h3>

                          <p className="truncate text-xs text-gray-500">
                            {application.applicant?.email || "No email"}
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-gray-500">Business</span>
                        <span className="truncate font-medium text-[#172B3A]">
                          {application.businessName || "Not provided"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Joined</span>
                        <span className="text-[#172B3A]">
                          {formatDate(application.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-gray-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(application)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-[#172B3A] hover:bg-gray-50"
                      >
                        <Eye size={15} />
                        Details
                      </button>

                      {application.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenAction(application, "APPROVED")
                            }
                            className="flex items-center justify-center rounded-lg bg-green-50 px-3 py-2 text-green-700 hover:bg-green-100"
                            title="Approve"
                          >
                            <CheckCircle2 size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenAction(application, "REJECTED")
                            }
                            className="flex items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
                            title="Reject"
                          >
                            <XCircle size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && applications.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {pagination.currentPage || page} of {totalPages || 1}
                {" · "}
                {totalApplications} total sellers
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={!pagination.hasPreviousPage}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={!pagination.hasNextPage}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#172B3A] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#172B3A]">
              Seller Account Details
            </DialogTitle>

            <DialogDescription>
              Review seller account and business information.
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-5 py-2">
              <div className="rounded-xl bg-[#F6F4EE] p-4">
                <div className="mb-3 flex items-center gap-2 font-semibold text-[#172B3A]">
                  <UserRound size={17} />
                  Seller Information
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Full Name</p>
                    <p className="mt-1 font-medium text-[#172B3A]">
                      {selectedApplication.applicant?.name || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Email Address</p>
                    <p className="mt-1 flex items-center gap-2 break-all font-medium text-[#172B3A]">
                      <Mail size={14} />
                      {selectedApplication.applicant?.email || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="mt-1 flex items-center gap-2 font-medium text-[#172B3A]">
                      <Phone size={14} />
                      {selectedApplication.applicant?.phone || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="mb-3 flex items-center gap-2 font-semibold text-[#172B3A]">
                  <Store size={17} />
                  Business Information
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Business Name</p>
                    <p className="mt-1 font-medium text-[#172B3A]">
                      {selectedApplication.businessName || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Business Description
                    </p>
                    <p className="mt-1 whitespace-pre-wrap leading-6 text-gray-700">
                      {selectedApplication.businessDescription ||
                        selectedApplication.description ||
                        "No description provided."}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      NID Verification Document
                    </p>

                    <SellerNidDocumentViewer
                      userId={selectedApplication.userId}
                      hasPrivateDocument={Boolean(
                        selectedApplication.hasNidDocument,
                      )}
                      legacyDocumentUrl={
                        selectedApplication.hasNidDocument
                          ? undefined
                          : selectedApplication.documentUrl ||
                            selectedApplication.nidOrDocument ||
                            undefined
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500">Seller Status</p>
                  <div className="mt-2">
                    <StatusBadge status={selectedApplication.status} />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Joined Date</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-[#172B3A]">
                    <CalendarDays size={15} />
                    {formatDate(selectedApplication.createdAt)}
                  </p>
                </div>
              </div>

              {selectedApplication.status === "PENDING" && (
                <div className="flex flex-col gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailsOpen(false);
                      handleOpenAction(selectedApplication, "APPROVED");
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve Seller
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDetailsOpen(false);
                      handleOpenAction(selectedApplication, "REJECTED");
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <XCircle size={17} />
                    Reject Seller
                  </button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog
        open={Boolean(actionApplication && actionType)}
        onOpenChange={(open) => {
          if (!open && !actionLoading) {
            setActionApplication(null);
            setActionType(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div
              className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full ${
                actionType === "APPROVED"
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {actionType === "APPROVED" ? (
                <CheckCircle2 size={24} />
              ) : (
                <AlertCircle size={24} />
              )}
            </div>

            <DialogTitle className="text-lg font-bold text-[#172B3A]">
              {actionType === "APPROVED" ? "Approve Seller?" : "Reject Seller?"}
            </DialogTitle>

            <DialogDescription className="leading-6">
              {actionType === "APPROVED"
                ? `Are you sure you want to approve ${actionApplication?.applicant?.name ?? "this seller"}?`
                : `Are you sure you want to reject ${actionApplication?.applicant?.name ?? "this seller"}?`}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => {
                setActionApplication(null);
                setActionType(null);
              }}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={actionLoading}
              onClick={handleConfirmAction}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                actionType === "APPROVED"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {actionLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Processing...
                </>
              ) : actionType === "APPROVED" ? (
                "Yes, Approve"
              ) : (
                "Yes, Reject"
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
