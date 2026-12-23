import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export type SellerListing = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  currency: string;
  condition: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
  location: string;
  images: {
    id: string;
    url: string;
    displayUrl: string;
  }[];
  status: "PENDING" | "APPROVED" | "REJECTED" | "SOLD";
  rejectionReason: string;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type SellerListingsResponse = {
  listings: SellerListing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function getMySellerListings(
  page = 1,
  limit = 10,
): Promise<SellerListingsResponse> {
  const response = await apiRequest<ApiResponse<SellerListingsResponse>>(
    `${API_ENDPOINTS.SELLER.LISTINGS}?page=${page}&limit=${limit}`,
    {
      method: "GET",
    },
  );

  return response.data;
}
