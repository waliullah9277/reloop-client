import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface WishlistImage {
  id: string;
  url: string;
  displayUrl?: string;
}

export interface WishlistSeller {
  id: string;
  name?: string;
  businessName?: string;
  profileImage?: string;
}

export interface WishlistListing {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  currency: string;
  condition: string;
  location: string;
  images: WishlistImage[];
  seller: WishlistSeller | null;
  availability: "AVAILABLE" | "RESERVED" | "SOLD";
  views: number;
  createdAt: string;
  updatedAt: string;
}

interface WishlistApiResponse {
  success: boolean;
  message: string;
  data: {
    wishlist: WishlistListing[];
    wishlistCount: number;
  };
}

interface WishlistMutationResponse {
  success: boolean;
  message: string;
  data: {
    listingId: string;
    isWishlisted: boolean;
    wishlistCount: number;
  };
}

export interface WishlistData {
  wishlist: WishlistListing[];
  wishlistCount: number;
}

export async function getMyWishlist(): Promise<WishlistData> {
  const response = await apiRequest<WishlistApiResponse>(
    API_ENDPOINTS.WISHLIST.BASE,
    {
      method: "GET",
    },
  );

  return response.data;
}

export async function addToWishlist(
  listingId: string,
): Promise<WishlistMutationResponse["data"]> {
  const response = await apiRequest<WishlistMutationResponse>(
    API_ENDPOINTS.WISHLIST.ITEM(listingId),
    {
      method: "POST",
    },
  );

  return response.data;
}

export async function removeFromWishlist(
  listingId: string,
): Promise<WishlistMutationResponse["data"]> {
  const response = await apiRequest<WishlistMutationResponse>(
    API_ENDPOINTS.WISHLIST.ITEM(listingId),
    {
      method: "DELETE",
    },
  );

  return response.data;
}
