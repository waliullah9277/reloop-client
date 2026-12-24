import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";

export type ListingSort = "NEWEST" | "PRICE_LOW" | "PRICE_HIGH" | "POPULAR";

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
  profileImage?: string;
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
  availability?: "AVAILABLE" | "RESERVED" | "SOLD";
  isFeatured?: boolean;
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
  location?: string;
  featured?: boolean;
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

export interface ListingReview {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName?: string;
  listingId: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ListingReviewsResponse {
  success: boolean;
  message: string;
  data: {
    listing: {
      id: string;
      title: string;
    };
    rating: {
      average: number;
      totalReviews: number;
      breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
    };
    reviews: ListingReview[];
    pagination: PublicListingsPagination;
  };
}

/* -------------------------------------------------------
   GET ALL PUBLIC LISTINGS

   Search, filtering, sorting and pagination are handled
   through backend MongoDB queries.
------------------------------------------------------- */

export async function getPublicListings(
  params: GetPublicListingsParams = {},
): Promise<PublicListingsResponse> {
  const query = new URLSearchParams();

  if (params.page !== undefined) {
    query.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.categoryId) {
    query.set("categoryId", params.categoryId);
  }

  if (params.condition && params.condition !== "ALL") {
    query.set("condition", params.condition);
  }

  if (params.sort) {
    query.set("sort", params.sort);
  }

  if (params.minPrice !== undefined) {
    query.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    query.set("maxPrice", String(params.maxPrice));
  }

  if (params.location?.trim()) {
    query.set("location", params.location.trim());
  }

  if (params.featured !== undefined) {
    query.set("featured", String(params.featured));
  }

  const url = `${API_ENDPOINTS.PUBLIC.LISTINGS}?${query.toString()}`;

  return apiRequest<PublicListingsResponse>(url, {
    method: "GET",
    requiresAuth: false,
  });
}

/* -------------------------------------------------------
   GET FEATURED PUBLIC LISTINGS

   Fetch approved listings from the backend.
   Featured items are prioritized by the server.
------------------------------------------------------- */

export async function getFeaturedPublicListings(
  limit = 4,
): Promise<PublicListing[]> {
  const response = await getPublicListings({
    page: 1,
    limit,
    featured: true,
  });

  return response.data.listings || [];
}

/* -------------------------------------------------------
   GET SINGLE PUBLIC LISTING DETAILS
------------------------------------------------------- */

export async function getPublicListingById(
  listingId: string,
): Promise<PublicListingDetailsResponse> {
  return apiRequest<PublicListingDetailsResponse>(
    API_ENDPOINTS.PUBLIC.LISTING_BY_ID(listingId),
    {
      method: "GET",
      requiresAuth: false,
    },
  );
}

/* -------------------------------------------------------
   GET REVIEWS FOR ONE SPECIFIC LISTING
------------------------------------------------------- */

export async function getPublicListingReviews(
  listingId: string,
  page = 1,
  limit = 10,
): Promise<ListingReviewsResponse> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiRequest<ListingReviewsResponse>(
    `${API_ENDPOINTS.PUBLIC.LISTING_REVIEWS(listingId)}?${query.toString()}`,
    {
      method: "GET",
      requiresAuth: false,
    },
  );
}
