import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface BuyerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  profileImage: string;
  role: "USER";
  createdAt: string | null;
  updatedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UpdateBuyerProfileInput {
  name: string;
  phone: string;
  address: string;
  profileImageFile?: File | null;
}

/* -------------------------------------------------------
   GET BUYER PROFILE
------------------------------------------------------- */

export async function getBuyerProfile(): Promise<BuyerProfile> {
  const response = await apiRequest<ApiResponse<BuyerProfile>>(
    API_ENDPOINTS.BUYER.PROFILE,
    {
      method: "GET",
    },
  );

  return response.data;
}

/* -------------------------------------------------------
   UPDATE BUYER PROFILE
------------------------------------------------------- */

export async function updateBuyerProfile(
  input: UpdateBuyerProfileInput,
): Promise<BuyerProfile> {
  const formData = new FormData();

  formData.append("name", input.name);
  formData.append("phone", input.phone);
  formData.append("address", input.address);

  if (input.profileImageFile) {
    formData.append("profileImage", input.profileImageFile);
  }

  const response = await apiRequest<ApiResponse<BuyerProfile>>(
    API_ENDPOINTS.BUYER.PROFILE,
    {
      method: "PATCH",
      body: formData,
    },
  );

  return response.data;
}
