import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface SellerReview {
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
}

export interface SellerRating {
  average: number;
  totalReviews: number;
  breakdown: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface SellerReviewsResponse {
  success: boolean;
  message: string;
  data: {
    seller: {
      id: string;
      name: string;
    };
    rating: SellerRating;
    reviews: SellerReview[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export async function getSellerReviews(
  sellerId: string,
  page = 1,
  limit = 10,
): Promise<SellerReviewsResponse> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiRequest<SellerReviewsResponse>(
    `${API_ENDPOINTS.REVIEWS.SELLER_REVIEWS(sellerId)}?${query.toString()}`,
    {
      method: "GET",
      requiresAuth: false,
    },
  );
}
