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

type PaginatedApiResponse<T, P> = ApiResponse<T> & {
  pagination: P;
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
  hasNidDocument?: boolean;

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
// Admin Category Management
// ==========================================

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminCategoriesPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type GetAdminCategoriesParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ALL" | "ACTIVE" | "INACTIVE";
};

export type AdminCategoriesResult = {
  categories: AdminCategory[];
  pagination: AdminCategoriesPagination;
};

export type CreateCategoryInput = {
  name: string;
  description?: string;
  image?: File | null;
};

export type UpdateCategoryInput = {
  name?: string;
  description?: string;
  image?: File | null;
};

// ==========================================
// Public Categories
// ==========================================

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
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

  const response = await apiRequest<
    PaginatedApiResponse<AdminUser[], AdminUsersPagination>
  >(`${API_ENDPOINTS.ADMIN.USERS}?${query.toString()}`, {
    method: "GET",
  });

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

  const response = await apiRequest<
    PaginatedApiResponse<SellerApplication[], SellerApplicationsPagination>
  >(`${API_ENDPOINTS.ADMIN.SELLER_APPLICATIONS}?${query.toString()}`, {
    method: "GET",
  });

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

// ==========================================
// Get Admin Categories
// ==========================================

export async function getAdminCategories(
  params: GetAdminCategoriesParams = {},
): Promise<AdminCategoriesResult> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  query.set("status", params.status ?? "ALL");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const response = await apiRequest<
    PaginatedApiResponse<AdminCategory[], AdminCategoriesPagination>
  >(`${API_ENDPOINTS.ADMIN.CATEGORIES}?${query.toString()}`, {
    method: "GET",
  });

  return {
    categories: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// Get Active Categories (Public)
// ==========================================

export async function getActiveCategories(): Promise<PublicCategory[]> {
  const response = await apiRequest<ApiResponse<PublicCategory[]>>(
    API_ENDPOINTS.CATEGORIES.ACTIVE,
    {
      method: "GET",
      requiresAuth: false,
    },
  );

  return response.data;
}

// ==========================================
// Create Category
// ==========================================

export async function createAdminCategory(
  input: CreateCategoryInput,
): Promise<AdminCategory> {
  const formData = new FormData();

  formData.append("name", input.name);

  if (input.description !== undefined) {
    formData.append("description", input.description);
  }

  if (input.image) {
    formData.append("image", input.image);
  }

  const response = await apiRequest<ApiResponse<AdminCategory>>(
    API_ENDPOINTS.ADMIN.CATEGORIES,
    {
      method: "POST",
      body: formData,
    },
  );

  return response.data;
}

// ==========================================
// Update Category
// ==========================================

export async function updateAdminCategory(
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<AdminCategory> {
  const formData = new FormData();

  if (input.name !== undefined) {
    formData.append("name", input.name);
  }

  if (input.description !== undefined) {
    formData.append("description", input.description);
  }

  if (input.image) {
    formData.append("image", input.image);
  }

  const response = await apiRequest<ApiResponse<AdminCategory>>(
    API_ENDPOINTS.ADMIN.CATEGORY_BY_ID(categoryId),
    {
      method: "PATCH",
      body: formData,
    },
  );

  return response.data;
}

// ==========================================
// Activate / Deactivate Category
// ==========================================

export async function updateAdminCategoryStatus(
  categoryId: string,
  isActive: boolean,
): Promise<AdminCategory> {
  const response = await apiRequest<ApiResponse<AdminCategory>>(
    API_ENDPOINTS.ADMIN.CATEGORY_STATUS(categoryId),
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    },
  );

  return response.data;
}

// ==========================================
// Delete Category
// ==========================================

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await apiRequest<ApiResponse<{ id: string; message: string }>>(
    API_ENDPOINTS.ADMIN.CATEGORY_BY_ID(categoryId),
    {
      method: "DELETE",
    },
  );
}

// ==========================================
// Seller Listing Management
// ==========================================

export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";

export type CreateSellerListingInput = {
  title: string;
  description: string;
  categoryId: string;
  price: number;
  condition: ListingCondition;
  location: string;
  images: File[];
};

export type CreatedSellerListing = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  currency: string;
  condition: ListingCondition;
  location: string;
  images: {
    id: string;
    url: string;
    displayUrl: string;
  }[];
  sellerId: string;
  status: "PENDING";
  createdAt: string;
  updatedAt: string;
};

export async function createSellerListing(
  input: CreateSellerListingInput,
): Promise<CreatedSellerListing> {
  const formData = new FormData();

  formData.append("title", input.title);
  formData.append("description", input.description);
  formData.append("categoryId", input.categoryId);
  formData.append("price", String(input.price));
  formData.append("condition", input.condition);
  formData.append("location", input.location);

  input.images.forEach((image) => {
    formData.append("images", image);
  });

  const response = await apiRequest<ApiResponse<CreatedSellerListing>>(
    API_ENDPOINTS.SELLER.LISTINGS,
    {
      method: "POST",
      body: formData,
    },
  );

  return response.data;
}
