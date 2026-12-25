import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface AdminMonthlyListingTrend {
  period: string;
  totalListings: number;
  pendingListings: number;
  approvedListings: number;
  rejectedListings: number;
  soldListings: number;
}

export interface AdminMonthlyOrderTrend {
  period: string;
  totalOrders: number;
  paidOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  refundedOrders: number;
}

export interface AdminPopularCategory {
  categoryName: string;
  listings: number;
}

export interface AdminMonthlyAnalytics {
  range: "12m";
  timezone: string;
  startDate: string;
  endDate: string;

  monthlyListingTrends: AdminMonthlyListingTrend[];
  monthlyOrderTrends: AdminMonthlyOrderTrend[];

  popularCategories: AdminPopularCategory[];
}

export interface AdminRevenueSummary {
  total: number;
  paidTransactions: number;
  currency: string;
}

export interface AdminAnalyticsDashboardResponse {
  revenue: AdminRevenueSummary;
  analytics: AdminMonthlyAnalytics;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Fetch the extended Admin Dashboard analytics.
 * Uses the existing protected Admin Dashboard endpoint.
 */
export async function getAdminMonthlyAnalytics(): Promise<AdminAnalyticsDashboardResponse> {
  const response = await apiRequest<
    ApiResponse<AdminAnalyticsDashboardResponse>
  >(API_ENDPOINTS.ADMIN.DASHBOARD_STATS, {
    method: "GET",
  });

  return {
    revenue: response.data.revenue,
    analytics: response.data.analytics,
  };
}
