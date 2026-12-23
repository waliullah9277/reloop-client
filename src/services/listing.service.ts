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
  seller: PublicListingSeller | null;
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
  minPrice?: number;
  maxPrice?: number;
  sort?: ListingSort;
}

export interface PublicListingsResponse {
  success: boolean;
  message: string;
  data: {
    listings: PublicListing[];
    pagination: PublicListingsPagination;
  };
}

export async function getPublicListings(
  params: GetPublicListingsParams = {},
): Promise<PublicListingsResponse> {
  const queryParams = new URLSearchParams();

  if (params.page !== undefined) {
    queryParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  if (params.search?.trim()) {
    queryParams.set("search", params.search.trim());
  }

  if (params.categoryId) {
    queryParams.set("categoryId", params.categoryId);
  }

  if (params.condition && params.condition !== "ALL") {
    queryParams.set("condition", params.condition);
  }

  if (params.minPrice !== undefined) {
    queryParams.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    queryParams.set("maxPrice", String(params.maxPrice));
  }

  if (params.sort) {
    queryParams.set("sort", params.sort);
  }

  const queryString = queryParams.toString();

  const url = queryString
    ? `${API_ENDPOINTS.PUBLIC.LISTINGS}?${queryString}`
    : API_ENDPOINTS.PUBLIC.LISTINGS;

  return apiRequest<PublicListingsResponse>(url, {
    method: "GET",
    requiresAuth: false,
  });
}
