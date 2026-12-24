import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface SellerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessDescription: string;
  profileImage: string;
  role: "SELLER";
  sellerStatus: string;
  hasNidDocument: boolean;
  nidDocumentFileName: string;
  nidDocumentUploadedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UpdateSellerProfileInput {
  name: string;
  phone: string;
  businessName: string;
  businessDescription: string;
  profileImageFile?: File | null;
  nidDocumentFile?: File | null;
}

export async function getSellerProfile(): Promise<SellerProfile> {
  const response = await apiRequest<ApiResponse<SellerProfile>>(
    API_ENDPOINTS.SELLER.PROFILE,
    {
      method: "GET",
    },
  );

  return response.data;
}

export async function updateSellerProfile(
  input: UpdateSellerProfileInput,
): Promise<SellerProfile> {
  const formData = new FormData();

  formData.append("name", input.name);
  formData.append("phone", input.phone);
  formData.append("businessName", input.businessName);
  formData.append("businessDescription", input.businessDescription);

  if (input.profileImageFile) {
    formData.append("profileImage", input.profileImageFile);
  }

  if (input.nidDocumentFile) {
    formData.append("nidDocument", input.nidDocumentFile);
  }

  const response = await apiRequest<ApiResponse<SellerProfile>>(
    API_ENDPOINTS.SELLER.PROFILE,
    {
      method: "PATCH",
      body: formData,
    },
  );

  return response.data;
}
