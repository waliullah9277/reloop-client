import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type AdminListingStatus = "PENDING" | "APPROVED" | "REJECTED" | "SOLD";

export type AdminListingFilter = "ALL" | AdminListingStatus;

export type AdminListingImage = {
  id: string;
  url: string;
  displayUrl: string;
};

export type AdminListingSeller = {
  id: string;
  name: string;
  email: string;
  profileImage: string;
};

export type AdminListing = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  currency: string;
  condition: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
  location: string;
  images: AdminListingImage[];
  status: AdminListingStatus;
  rejectionReason: string;
  views: number;
  seller: AdminListingSeller;
  reviewedBy: string | null;
  reviewedAt: string | null;
  isRemoved?: boolean;
  removalReason?: string;
  removedBy?: string | null;
  removedAt?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminListingsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type GetAdminListingsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminListingFilter;
};

export type AdminListingsResult = {
  listings: AdminListing[];
  pagination: AdminListingsPagination;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type PaginatedApiResponse<T, P> = ApiResponse<T> & {
  pagination: P;
};

// ==========================================
// Get All Admin Listings
// ==========================================

export async function getAdminListings(
  params: GetAdminListingsParams = {},
): Promise<AdminListingsResult> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  query.set("status", params.status ?? "ALL");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const response = await apiRequest<
    PaginatedApiResponse<AdminListing[], AdminListingsPagination>
  >(`${API_ENDPOINTS.ADMIN.LISTINGS}?${query.toString()}`, {
    method: "GET",
  });

  return {
    listings: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// Get Single Listing Details
// ==========================================

export async function getAdminListingById(
  listingId: string,
): Promise<AdminListing> {
  const response = await apiRequest<ApiResponse<AdminListing>>(
    API_ENDPOINTS.ADMIN.LISTING_BY_ID(listingId),
    {
      method: "GET",
    },
  );

  return response.data;
}

// ==========================================
// Approve or Reject Listing
// ==========================================

export async function updateAdminListingStatus(
  listingId: string,
  status: "APPROVED" | "REJECTED",
  rejectionReason = "",
): Promise<AdminListing> {
  const response = await apiRequest<ApiResponse<AdminListing>>(
    API_ENDPOINTS.ADMIN.LISTING_STATUS(listingId),
    {
      method: "PATCH",
      body: JSON.stringify({
        status,
        rejectionReason,
      }),
    },
  );

  return response.data;
}

// ==========================================
// Remove Listing from Marketplace (Soft Remove)
// ==========================================

export async function removeAdminListing(
  listingId: string,
  reason: string,
): Promise<AdminListing> {
  const response = await apiRequest<ApiResponse<AdminListing>>(
    API_ENDPOINTS.ADMIN.LISTING_REMOVE(listingId),
    {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    },
  );

  return response.data;
}
