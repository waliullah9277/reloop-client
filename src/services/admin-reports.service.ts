import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type AdminReportRange = "7d" | "30d" | "90d" | "12m";

export type AdminReportTrend = {
  period: string;
  revenue: number;
  transactions: number;
  orders: number;
};

export type AdminReportCategory = {
  categoryName: string;
  orders: number;
  revenue: number;
};

export type AdminReportSeller = {
  sellerId: string;
  sellerName: string;
  orders: number;
  revenue: number;
};

export type AdminReportsData = {
  range: AdminReportRange;

  period: {
    startDate: string;
    endDate: string;
  };

  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalTransactions: number;
    averageOrderValue: number;
    currency: string;
  };

  trends: AdminReportTrend[];

  topCategories: AdminReportCategory[];

  topSellers: AdminReportSeller[];

  generatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

/* -------------------------------------------------------
   GET ADMIN REPORTS
------------------------------------------------------- */

export async function getAdminReports(
  range: AdminReportRange = "30d",
): Promise<AdminReportsData> {
  const query = new URLSearchParams();

  query.set("range", range);

  const response = await apiRequest<ApiResponse<AdminReportsData>>(
    `${API_ENDPOINTS.ADMIN.REPORTS}?${query.toString()}`,
    {
      method: "GET",
    },
  );

  return response.data;
}
