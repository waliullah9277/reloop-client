import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";

export type ListingSort = "NEWEST" | "PRICE_LOW" | "PRICE_HIGH";

export interface PublicListingImage {
  id: string;
  url: string;
  displayUrl?: string;
}

export interface PublicListingSeller {
  id: string;
  name?: string;
  businessName?: string;
  image?: string;
}

export interface PublicListing {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  currency: string;
  condition: ListingCondition;
  location: string;
  images: PublicListingImage[];
  seller: PublicListingSeller;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicListingsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetPublicListingsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  condition?: ListingCondition | "ALL";
  sort?: ListingSort;
  minPrice?: number;
  maxPrice?: number;
}

export interface PublicListingsResponse {
  success: boolean;
  message: string;
  data: {
    listings: PublicListing[];
    pagination: PublicListingsPagination;
  };
}

export interface PublicListingDetailsResponse {
  success: boolean;
  message: string;
  data: PublicListing;
}

// Get all public listings
export async function getPublicListings(
  params: GetPublicListingsParams = {},
): Promise<PublicListingsResponse> {
  const query = new URLSearchParams();

  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.categoryId) query.set("categoryId", params.categoryId);

  if (params.condition && params.condition !== "ALL") {
    query.set("condition", params.condition);
  }

  if (params.sort) query.set("sort", params.sort);

  if (params.minPrice !== undefined) {
    query.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    query.set("maxPrice", String(params.maxPrice));
  }

  const url = `${API_ENDPOINTS.PUBLIC.LISTINGS}?${query.toString()}`;

  return apiRequest<PublicListingsResponse>(url, {
    method: "GET",
    requiresAuth: false,
  });
}

// Get single public listing details
export async function getPublicListingById(
  listingId: string,
): Promise<PublicListingDetailsResponse> {
  const url = `${API_ENDPOINTS.PUBLIC.LISTINGS}/${encodeURIComponent(listingId)}`;

  return apiRequest<PublicListingDetailsResponse>(url, {
    method: "GET",
    requiresAuth: false,
  });
}