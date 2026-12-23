import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

// ==========================================
// Common API Types
// ==========================================

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type PaginatedApiResponse<T> = ApiResponse<T> & {
  pagination: AdminUsersPagination;
};

// ==========================================
// Admin Dashboard
// ==========================================

export type AdminDashboardStats = {
  users: {
    total: number;
    buyers: number;
    sellers: number;
  };

  sellers: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };

  listings: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };

  orders: {
    total: number;
  };

  categories: {
    total: number;
  };

  reviews: {
    total: number;
  };

  generatedAt: string;
};

// ==========================================
// Admin User Management
// ==========================================

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "SELLER" | "ADMIN";
  accountType: "BUYER" | "SELLER";
  sellerStatus: "PENDING" | "APPROVED" | "REJECTED" | "NOT_APPLICABLE";
  isBanned: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminUsersPagination = {
  currentPage: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type GetAdminUsersParams = {
  page?: number;
  limit?: number;
  search?: string;
  role?: "ALL" | "USER" | "SELLER" | "ADMIN";
};

export type AdminUsersResult = {
  users: AdminUser[];
  pagination: AdminUsersPagination;
};

// ==========================================
// Seller Applications
// ==========================================

export type SellerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type SellerApplication = {
  id?: string;
  _id?: string;
  userId: string;
  businessName?: string;
  businessDescription?: string;
  description?: string;
  nidOrDocument?: string;
  documentUrl?: string;
  status: SellerApplicationStatus;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string | null;
  updatedAt?: string | null;

  applicant: {
    id: string;
    name: string;
    email: string;
    profileImage?: string | null;
    phone?: string | null;
    role: "USER" | "SELLER" | "ADMIN";
    isBanned: boolean;
  };
};

export type SellerApplicationsPagination = {
  currentPage: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type GetSellerApplicationsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ALL" | SellerApplicationStatus;
};

export type SellerApplicationsResult = {
  applications: SellerApplication[];
  pagination: SellerApplicationsPagination;
};

// ==========================================
// Seller Dashboard
// ==========================================

export type SellerDashboardStats = {
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
  };

  orders: {
    total: number;
    revenue: number;
    pendingShipments: number;
  };

  recentOrders: unknown[];

  generatedAt: string;
};

// ==========================================
// Admin Dashboard API
// ==========================================

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const response = await apiRequest<ApiResponse<AdminDashboardStats>>(
    API_ENDPOINTS.ADMIN.DASHBOARD_STATS,
    {
      method: "GET",
    },
  );

  return response.data;
}

// ==========================================
// Admin Users API
// ==========================================

export async function getAdminUsers(
  params: GetAdminUsersParams = {},
): Promise<AdminUsersResult> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  query.set("role", params.role ?? "ALL");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const response = await apiRequest<PaginatedApiResponse<AdminUser[]>>(
    `${API_ENDPOINTS.ADMIN.USERS}?${query.toString()}`,
    {
      method: "GET",
    },
  );

  return {
    users: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// Block or Unblock User
// ==========================================

export async function updateUserBanStatus(
  userId: string,
  isBanned: boolean,
): Promise<void> {
  await apiRequest<ApiResponse<{ userId: string; isBanned: boolean }>>(
    API_ENDPOINTS.ADMIN.USER_BAN(userId),
    {
      method: "PATCH",
      body: JSON.stringify({ isBanned }),
    },
  );
}

// ==========================================
// Get Seller Applications
// ==========================================

export async function getSellerApplications(
  params: GetSellerApplicationsParams = {},
): Promise<SellerApplicationsResult> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  query.set("status", params.status ?? "ALL");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const response = await apiRequest<PaginatedApiResponse<SellerApplication[]>>(
    `${API_ENDPOINTS.ADMIN.SELLER_APPLICATIONS}?${query.toString()}`,
    {
      method: "GET",
    },
  );

  return {
    applications: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// Approve or Reject Seller Application
// ==========================================

export async function updateSellerApplicationStatus(
  userId: string,
  status: "APPROVED" | "REJECTED",
): Promise<void> {
  await apiRequest<ApiResponse<{ userId: string; status: string }>>(
    API_ENDPOINTS.ADMIN.SELLER_APPLICATION_STATUS(userId),
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

// ==========================================
// Get Seller Dashboard Statistics
// ==========================================

export async function getSellerDashboardStats(): Promise<SellerDashboardStats> {
  const response = await apiRequest<ApiResponse<SellerDashboardStats>>(
    API_ENDPOINTS.SELLER.DASHBOARD_STATS,
    {
      method: "GET",
    },
  );

  return response.data;
}
