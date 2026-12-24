"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Ban,
  Unlock,
  Loader2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Store,
  UserRoundPlus,
  CheckCircle2,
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
  type AdminUser,
  type AdminUsersPagination,
  getAdminUsers,
  updateUserBanStatus,
} from "@/services/admin.service";

import { promoteBuyerToSeller } from "@/services/admin-user-promotion.service";

type RoleFilter = "ALL" | "USER" | "SELLER" | "ADMIN";

type PendingAction = {
  user: AdminUser;
  isBanned: boolean;
} | null;

type PendingPromotion = AdminUser | null;

const PAGE_LIMIT = 10;

const roleFilters: {
  label: string;
  value: RoleFilter;
}[] = [
  { label: "All Users", value: "ALL" },
  { label: "Buyers", value: "USER" },
  { label: "Sellers", value: "SELLER" },
  { label: "Admins", value: "ADMIN" },
];

/* -------------------------------------------------------
   DATE FORMAT
------------------------------------------------------- */

function formatDate(date: string | null) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* -------------------------------------------------------
   STATUS BADGE
------------------------------------------------------- */

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    USER: "border-blue-200 bg-blue-50 text-blue-700",
    SELLER: "border-purple-200 bg-purple-50 text-purple-700",
    ADMIN: "border-[#172B3A] bg-[#172B3A] text-white",
    BLOCKED: "border-red-200 bg-red-50 text-red-700",
    ACTIVE: "border-green-200 bg-green-50 text-green-700",
  };

  const labels: Record<string, string> = {
    USER: "Buyer",
    SELLER: "Seller",
    ADMIN: "Admin",
    BLOCKED: "Blocked",
    ACTIVE: "Active",
  };

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${
        styles[status] || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

/* -------------------------------------------------------
   USER AVATAR
------------------------------------------------------- */

function UserAvatar({ name }: { name: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F6F4EE] font-bold text-[#172B3A]">
      {name?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );
}

/* -------------------------------------------------------
   ADMIN USERS PAGE
------------------------------------------------------- */

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [activeRole, setActiveRole] = useState<RoleFilter>("ALL");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<AdminUsersPagination>({
    currentPage: 1,
    limit: PAGE_LIMIT,
    totalUsers: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Block/Unblock state
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const [processingId, setProcessingId] = useState<string | null>(null);

  // Promote-to-seller state
  const [pendingPromotion, setPendingPromotion] =
    useState<PendingPromotion>(null);

  const [promotionProcessingId, setPromotionProcessingId] = useState<
    string | null
  >(null);

  /* -----------------------------------------------------
     FETCH USERS
  ----------------------------------------------------- */

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getAdminUsers({
        page,
        limit: PAGE_LIMIT,
        search,
        role: activeRole,
      });

      setUsers(result.users);
      setPagination(result.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load users.",
      );

      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, activeRole]);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => {
        void fetchUsers();
      },
      search ? 350 : 0,
    );

    return () => window.clearTimeout(timeout);
  }, [fetchUsers, search]);

  /* -----------------------------------------------------
     SEARCH AND ROLE FILTER
  ----------------------------------------------------- */

  const handleRoleChange = (role: RoleFilter) => {
    setActiveRole(role);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) {
      return;
    }

    setPage(nextPage);
  };

  /* -----------------------------------------------------
     BLOCK / UNBLOCK DIALOG
  ----------------------------------------------------- */

  const openActionDialog = (user: AdminUser) => {
    if (user.role === "ADMIN") return;

    setPendingAction({
      user,
      isBanned: !user.isBanned,
    });
  };

  /* -----------------------------------------------------
     EXECUTE BLOCK / UNBLOCK
  ----------------------------------------------------- */

  const executeAction = async () => {
    if (!pendingAction) return;

    const { user, isBanned } = pendingAction;

    try {
      setProcessingId(user.id);

      await updateUserBanStatus(user.id, isBanned);

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id ? { ...item, isBanned } : item,
        ),
      );

      toast.success(
        isBanned
          ? `${user.name}'s account has been blocked.`
          : `${user.name}'s account has been unblocked.`,
      );

      setPendingAction(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The action could not be completed.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* -----------------------------------------------------
     OPEN PROMOTION DIALOG
  ----------------------------------------------------- */

  const openPromotionDialog = (user: AdminUser) => {
    if (user.role !== "USER") return;
    if (user.isBanned) return;

    setPendingPromotion(user);
  };

  /* -----------------------------------------------------
     EXECUTE PROMOTION
  ----------------------------------------------------- */

  const executePromotion = async () => {
    if (!pendingPromotion) return;

    const user = pendingPromotion;

    try {
      setPromotionProcessingId(user.id);

      await promoteBuyerToSeller(user.id);

      toast.success("Buyer promoted to seller successfully.", {
        description: `${user.name} can now access the approved seller dashboard.`,
      });

      setPendingPromotion(null);

      // Refresh the user list so role and seller status
      // remain consistent with the backend.
      await fetchUsers();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to promote buyer to seller.",
      );
    } finally {
      setPromotionProcessingId(null);
    }
  };

  /* -----------------------------------------------------
     PAGINATION NUMBERS
  ----------------------------------------------------- */

  const pageNumbers = Array.from(
    { length: pagination.totalPages },
    (_, index) => index + 1,
  ).filter(
    (number) =>
      number === 1 ||
      number === pagination.totalPages ||
      Math.abs(number - page) <= 1,
  );

  /* -----------------------------------------------------
     USER ACTION BUTTONS
  ----------------------------------------------------- */

  const renderUserActions = (user: AdminUser) => {
    if (user.role === "ADMIN") {
      return (
        <span className="text-xs font-medium text-gray-400">Protected</span>
      );
    }

    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        {user.role === "USER" && !user.isBanned && (
          <button
            type="button"
            onClick={() => openPromotionDialog(user)}
            disabled={
              promotionProcessingId === user.id || processingId === user.id
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserRoundPlus size={14} />
            Promote
          </button>
        )}

        <button
          type="button"
          onClick={() => openActionDialog(user)}
          disabled={
            promotionProcessingId === user.id || processingId === user.id
          }
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            user.isBanned
              ? "bg-green-50 text-green-700 hover:bg-green-100"
              : "bg-[#F6F4EE] text-[#172B3A] hover:bg-[#eae8df]"
          }`}
        >
          {user.isBanned ? <Unlock size={14} /> : <Ban size={14} />}

          {user.isBanned ? "Unblock" : "Block"}
        </button>
      </div>
    );
  };

  /* -----------------------------------------------------
     PAGE UI
  ----------------------------------------------------- */

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#718096]">
            <Users size={16} />
            Admin / User Management
          </div>

          <h1 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            User Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View platform accounts, promote buyers and manage account access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchUsers()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eae8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Users
        </button>
      </section>

      {/* Total users */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-[#eae8df] bg-white p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">
              Total Platform Users
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#172B3A]">
              {pagination.totalUsers}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#eae8df] bg-white p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
            <ShieldCheck size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">Current Page</p>

            <h2 className="mt-1 text-2xl font-bold text-[#172B3A]">
              {pagination.totalPages > 0
                ? `${pagination.currentPage} / ${pagination.totalPages}`
                : "0 / 0"}
            </h2>
          </div>
        </div>
      </section>

      {/* Users section */}
      <section className="overflow-hidden rounded-2xl border border-[#eae8df] bg-white">
        {/* Search and filters */}
        <div className="border-b border-[#eae8df] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                All Platform Users
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Search users and filter accounts by role.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-[#eae8df] bg-[#FAFAF8] py-2.5 pl-10 pr-4 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {roleFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleRoleChange(filter.value)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeRole === filter.value
                    ? "bg-[#172B3A] text-white"
                    : "border border-[#eae8df] bg-white text-gray-600 hover:bg-[#F6F4EE]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-[#172B3A]" />

            <p className="text-sm text-gray-500">Loading platform users...</p>
          </div>
        ) : users.length === 0 ? (
          /* Empty state */
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F6F4EE] text-gray-400">
              <Users size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-[#172B3A]">
              No Users Found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              {search
                ? "No users match your search. Try another name or email."
                : "There are no users in this category yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] text-left">
                <thead className="bg-[#F6F4EE]">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Seller Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Access</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f0eee8]">
                  {users.map((user) => (
                    <tr key={user.id} className="transition hover:bg-[#FCFCFA]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={user.name} />

                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate text-sm font-semibold text-[#172B3A]">
                              {user.name}
                            </p>

                            <p className="max-w-[190px] truncate text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={user.role} />
                      </td>

                      <td className="px-5 py-4">
                        {user.role === "SELLER" ? (
                          <span className="text-xs font-medium text-gray-600">
                            {user.sellerStatus}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          status={user.isBanned ? "BLOCKED" : "ACTIVE"}
                        />
                      </td>

                      <td className="px-6 py-4 text-right">
                        {renderUserActions(user)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-[#f0eee8] md:hidden">
              {users.map((user) => (
                <div key={user.id} className="space-y-4 p-4">
                  <div className="flex items-start gap-3">
                    <UserAvatar name={user.name} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#172B3A]">
                        {user.name}
                      </p>

                      <p className="break-all text-xs text-gray-500">
                        {user.email}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>

                    <StatusBadge
                      status={user.isBanned ? "BLOCKED" : "ACTIVE"}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={user.role} />

                    {user.role === "SELLER" && (
                      <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
                        {user.sellerStatus}
                      </span>
                    )}
                  </div>

                  {user.role === "ADMIN" ? (
                    <p className="text-center text-xs text-gray-400">
                      Admin account is protected.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {user.role === "USER" && !user.isBanned && (
                        <button
                          type="button"
                          onClick={() => openPromotionDialog(user)}
                          disabled={promotionProcessingId === user.id}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-50 px-3 py-2.5 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:opacity-50"
                        >
                          <UserRoundPlus size={15} />
                          Promote to Seller
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openActionDialog(user)}
                        disabled={
                          processingId === user.id ||
                          promotionProcessingId === user.id
                        }
                        className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                          user.isBanned
                            ? "bg-green-50 text-green-700"
                            : "bg-[#F6F4EE] text-[#172B3A]"
                        }`}
                      >
                        {user.isBanned ? (
                          <Unlock size={15} />
                        ) : (
                          <Ban size={15} />
                        )}

                        {user.isBanned ? "Unblock Account" : "Block Account"}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && pagination.totalUsers > 0 && (
          <div className="flex flex-col gap-4 border-t border-[#eae8df] bg-[#FCFCFA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-semibold text-[#172B3A]">
                {(pagination.currentPage - 1) * pagination.limit + 1}
              </span>
              {" - "}
              <span className="font-semibold text-[#172B3A]">
                {Math.min(
                  pagination.currentPage * pagination.limit,
                  pagination.totalUsers,
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#172B3A]">
                {pagination.totalUsers}
              </span>{" "}
              users
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={!pagination.hasPreviousPage || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#eae8df] bg-white px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              {pageNumbers.map((pageNumber, index) => {
                const previousNumber = pageNumbers[index - 1];

                const showEllipsis =
                  previousNumber && pageNumber - previousNumber > 1;

                return (
                  <span key={pageNumber} className="flex items-center gap-1.5">
                    {showEllipsis && (
                      <span className="px-1 text-xs text-gray-400">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => handlePageChange(pageNumber)}
                      className={`h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition ${
                        page === pageNumber
                          ? "bg-[#172B3A] text-white"
                          : "border border-[#eae8df] bg-white text-[#172B3A] hover:bg-[#F6F4EE]"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  </span>
                );
              })}

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={!pagination.hasNextPage || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#eae8df] bg-white px-3 text-xs font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Security note */}
      <div className="flex items-start gap-3 rounded-xl border border-[#eae8df] bg-white p-4">
        <ShieldAlert size={19} className="mt-0.5 shrink-0 text-[#172B3A]" />

        <div>
          <h3 className="text-sm font-semibold text-[#172B3A]">
            Account Security
          </h3>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            Admin accounts are protected from blocking. Only active buyer
            accounts can be promoted to seller. Promoted sellers receive
            approved status through explicit Admin authorization.
          </p>
        </div>
      </div>

      {/* Block / Unblock confirmation dialog */}
      <Dialog
        open={!!pendingAction}
        onOpenChange={(open) => {
          if (!open && !processingId) {
            setPendingAction(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[440px]">
          {pendingAction && (
            <>
              <DialogHeader>
                <div
                  className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full ${
                    pendingAction.isBanned
                      ? "bg-red-50 text-red-600"
                      : "bg-green-50 text-green-600"
                  }`}
                >
                  {pendingAction.isBanned ? (
                    <Ban size={23} />
                  ) : (
                    <Unlock size={23} />
                  )}
                </div>

                <DialogTitle className="text-lg font-bold text-[#172B3A]">
                  {pendingAction.isBanned
                    ? "Block This Account?"
                    : "Unblock This Account?"}
                </DialogTitle>

                <DialogDescription className="leading-6">
                  {pendingAction.isBanned
                    ? "This user will lose access to protected ReLoop features until the account is unblocked."
                    : "This user will regain access to protected ReLoop features."}
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-[#eae8df] bg-[#F6F4EE] p-4">
                <p className="text-sm font-semibold text-[#172B3A]">
                  {pendingAction.user.name}
                </p>

                <p className="mt-1 break-all text-xs text-gray-500">
                  {pendingAction.user.email}
                </p>
              </div>

              <DialogFooter className="mt-2 sm:flex-row">
                <button
                  type="button"
                  disabled={!!processingId}
                  onClick={() => setPendingAction(null)}
                  className="rounded-lg border border-[#eae8df] px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-[#F6F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={!!processingId}
                  onClick={() => void executeAction()}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    pendingAction.isBanned
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {processingId ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing...
                    </>
                  ) : pendingAction.isBanned ? (
                    "Yes, Block Account"
                  ) : (
                    "Yes, Unblock Account"
                  )}
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Promote Buyer to Seller confirmation dialog */}
      <Dialog
        open={!!pendingPromotion}
        onOpenChange={(open) => {
          if (!open && !promotionProcessingId) {
            setPendingPromotion(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px]">
          {pendingPromotion && (
            <>
              <DialogHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                  <Store size={24} />
                </div>

                <DialogTitle className="text-lg font-bold text-[#172B3A]">
                  Promote Buyer to Seller?
                </DialogTitle>

                <DialogDescription className="leading-6">
                  This action will change the selected buyer's account role to
                  Seller and grant approved seller access immediately.
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-[#eae8df] bg-[#F6F4EE] p-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={pendingPromotion.name} />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#172B3A]">
                      {pendingPromotion.name}
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-500">
                      {pendingPromotion.email}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#eae8df] pt-4">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-gray-500">Current role</span>

                    <StatusBadge status="USER" />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-gray-500">New role</span>

                    <StatusBadge status="SELLER" />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-gray-500">Seller approval</span>

                    <span className="font-semibold text-green-700">
                      Approved
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-purple-100 bg-purple-50 p-3">
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-purple-600"
                />

                <p className="text-xs leading-5 text-purple-800">
                  This is an explicit Admin approval. The user will gain access
                  to Seller Dashboard and seller features.
                </p>
              </div>

              <DialogFooter className="mt-2 sm:flex-row">
                <button
                  type="button"
                  disabled={!!promotionProcessingId}
                  onClick={() => setPendingPromotion(null)}
                  className="rounded-lg border border-[#eae8df] px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-[#F6F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={!!promotionProcessingId}
                  onClick={() => void executePromotion()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {promotionProcessingId ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Promoting...
                    </>
                  ) : (
                    <>
                      <UserRoundPlus size={16} />
                      Confirm Promotion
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
