import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  profileImage: string;
  role: "ADMIN";
  createdAt: string | null;
  updatedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UpdateAdminProfileInput {
  name: string;
  phone: string;
  address: string;
  profileImageFile?: File | null;
}

export async function getAdminProfile(): Promise<AdminProfile> {
  const response = await apiRequest<ApiResponse<AdminProfile>>(
    API_ENDPOINTS.ADMIN.PROFILE,
    {
      method: "GET",
    },
  );

  return response.data;
}

export async function updateAdminProfile(
  input: UpdateAdminProfileInput,
): Promise<AdminProfile> {
  const formData = new FormData();

  formData.append("name", input.name);
  formData.append("phone", input.phone);
  formData.append("address", input.address);

  if (input.profileImageFile) {
    formData.append("profileImage", input.profileImageFile);
  }

  const response = await apiRequest<ApiResponse<AdminProfile>>(
    API_ENDPOINTS.ADMIN.PROFILE,
    {
      method: "PATCH",
      body: formData,
    },
  );

  return response.data;
}
