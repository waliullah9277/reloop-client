import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface PromoteBuyerResponse {
  userId: string;
  role: "SELLER";
  accountType: "SELLER";
  sellerStatus: "APPROVED";
  businessName: string;
  promotedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/* -------------------------------------------------------
   PROMOTE BUYER TO SELLER

   The Admin explicitly approves the buyer as a seller.
------------------------------------------------------- */

export async function promoteBuyerToSeller(
  userId: string,
): Promise<PromoteBuyerResponse> {
  const endpoint = `${API_ENDPOINTS.ADMIN.USERS}/${encodeURIComponent(userId)}/promote-to-seller`;

  const response = await apiRequest<ApiResponse<PromoteBuyerResponse>>(
    endpoint,
    {
      method: "PATCH",
    },
  );

  return response.data;
}
