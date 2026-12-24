import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type SellerApplicationStatus =
  | "NOT_APPLIED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export interface SellerApplication {
  status: SellerApplicationStatus;
  businessName: string;
  businessDescription: string;
  createdAt: string | null;
  updatedAt: string | null;
  reviewedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApplySellerInput {
  businessName: string;
  businessDescription: string;
}

/* -------------------------------------------------------
   GET MY SELLER APPLICATION
------------------------------------------------------- */

export async function getMySellerApplication(): Promise<SellerApplication> {
  const response = await apiRequest<ApiResponse<SellerApplication>>(
    API_ENDPOINTS.SELLER_APPLICATIONS.MY_APPLICATION,
    {
      method: "GET",
    },
  );

  return response.data;
}

/* -------------------------------------------------------
   APPLY TO BECOME A SELLER
------------------------------------------------------- */

export async function applyToBecomeSeller(
  input: ApplySellerInput,
): Promise<SellerApplication> {
  const response = await apiRequest<ApiResponse<SellerApplication>>(
    API_ENDPOINTS.SELLER_APPLICATIONS.BASE,
    {
      method: "POST",
      body: JSON.stringify({
        businessName: input.businessName.trim(),
        businessDescription: input.businessDescription.trim(),
      }),
    },
  );

  return response.data;
}
