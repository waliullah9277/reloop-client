import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type AdminDashboardStats = {
  users: {
    total: number;
    buyers: number;
    sellers: number;
  };

  sellers: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };

  listings: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };

  orders: {
    total: number;
  };

  categories: {
    total: number;
  };

  reviews: {
    total: number;
  };

  generatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const response = await apiRequest<ApiResponse<AdminDashboardStats>>(
    API_ENDPOINTS.ADMIN.DASHBOARD_STATS,
    {
      method: "GET",
    },
  );

  return response.data;
}
