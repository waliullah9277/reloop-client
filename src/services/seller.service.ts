import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";

export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED" | "SOLD";

export type SellerListing = {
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
  status: ListingStatus;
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

export type CreateSellerListingInput = {
  title: string;
  description: string;
  categoryId: string;
  price: number;
  condition: ListingCondition;
  location: string;
  images: File[];
};

export type UpdateSellerListingInput = {
  title: string;
  description: string;
  categoryId: string;
  price: number;
  condition: ListingCondition;
  location: string;
  keepImageIds: string[];
  images: File[];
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

export async function createSellerListing(input: CreateSellerListingInput) {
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

  return apiRequest<ApiResponse<SellerListing>>(API_ENDPOINTS.SELLER.LISTINGS, {
    method: "POST",
    body: formData,
  });
}

export async function updateMySellerListing(
  listingId: string,
  input: UpdateSellerListingInput,
) {
  const formData = new FormData();

  formData.append("title", input.title);
  formData.append("description", input.description);
  formData.append("categoryId", input.categoryId);
  formData.append("price", String(input.price));
  formData.append("condition", input.condition);
  formData.append("location", input.location);

  // IDs of old images that the seller wants to keep.
  formData.append("keepImageIds", JSON.stringify(input.keepImageIds));

  // Newly selected images.
  input.images.forEach((image) => {
    formData.append("images", image);
  });

  return apiRequest<ApiResponse<SellerListing>>(
    `${API_ENDPOINTS.SELLER.LISTINGS}/${encodeURIComponent(listingId)}`,
    {
      method: "PATCH",
      body: formData,
    },
  );
}

export async function deleteMySellerListing(listingId: string) {
  return apiRequest<ApiResponse<null>>(
    `${API_ENDPOINTS.SELLER.LISTINGS}/${encodeURIComponent(listingId)}`,
    {
      method: "DELETE",
    },
  );
}
