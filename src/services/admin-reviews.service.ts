import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type AdminReview = {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName: string;
  sellerId: string;
  listingId: string;
  listingTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type AdminReviewRatingFilter = "ALL" | "1" | "2" | "3" | "4" | "5";

export type AdminReviewsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type AdminReviewSummary = {
  totalReviews: number;
  averageRating: number;
  ratingBreakdown: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type PaginatedApiResponse<T> = ApiResponse<T> & {
  pagination: AdminReviewsPagination;
};

export type GetAdminReviewsParams = {
  page?: number;
  limit?: number;
  search?: string;
  rating?: AdminReviewRatingFilter;
};

/* -------------------------------------------------------
   GET ALL ADMIN REVIEWS
------------------------------------------------------- */

export async function getAdminReviews(
  params: GetAdminReviewsParams = {},
): Promise<{
  reviews: AdminReview[];
  pagination: AdminReviewsPagination;
}> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  query.set("rating", params.rating ?? "ALL");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const response = await apiRequest<PaginatedApiResponse<AdminReview[]>>(
    `${API_ENDPOINTS.ADMIN.REVIEWS}?${query.toString()}`,
    {
      method: "GET",
    },
  );

  return {
    reviews: response.data,
    pagination: response.pagination,
  };
}

/* -------------------------------------------------------
   GET ADMIN REVIEW SUMMARY
------------------------------------------------------- */

export async function getAdminReviewsSummary(): Promise<AdminReviewSummary> {
  const response = await apiRequest<ApiResponse<AdminReviewSummary>>(
    API_ENDPOINTS.ADMIN.REVIEW_SUMMARY,
    {
      method: "GET",
    },
  );

  return response.data;
}

/* -------------------------------------------------------
   GET SINGLE ADMIN REVIEW
------------------------------------------------------- */

export async function getAdminReviewById(
  reviewId: string,
): Promise<AdminReview> {
  const response = await apiRequest<ApiResponse<AdminReview>>(
    API_ENDPOINTS.ADMIN.REVIEW_BY_ID(reviewId),
    {
      method: "GET",
    },
  );

  return response.data;
}

/* -------------------------------------------------------
   DELETE ADMIN REVIEW
------------------------------------------------------- */

export async function deleteAdminReview(
  reviewId: string,
): Promise<{ id: string }> {
  const response = await apiRequest<ApiResponse<{ id: string }>>(
    API_ENDPOINTS.ADMIN.REVIEW_BY_ID(reviewId),
    {
      method: "DELETE",
    },
  );

  return response.data;
}
