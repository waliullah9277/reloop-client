import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type SellerMonthlyEarning = {
  period: string;
  label: string;
  revenue: number;
  orders: number;
};

export type SellerOrderStatusBreakdown = {
  status: string;
  total: number;
};

export type SellerTopProduct = {
  title: string;
  orders: number;
  revenue: number;
};

export type SellerRecentEarningOrder = {
  id: string;
  orderNumber: string;
  buyerName: string;
  product: {
    title: string;
    image: string;
  };
  totalAmount: number;
  currency: string;
  status: string;
  createdAt: string;
};

export type SellerEarningsOverview = {
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
  };

  orders: {
    total: number;
    revenue: number;
    pendingShipments: number;
  };

  earnings: {
    currency: string;
    lifetimeRevenue: number;
    lifetimeOrders: number;
    lastSixMonthRevenue: number;
    lastSixMonthOrders: number;
    monthlyTrend: SellerMonthlyEarning[];
    orderStatusBreakdown: SellerOrderStatusBreakdown[];
    topProducts: SellerTopProduct[];
  };

  recentOrders: SellerRecentEarningOrder[];

  generatedAt: string;
};

export async function getSellerEarningsOverview(): Promise<SellerEarningsOverview> {
  const response = await apiRequest<ApiResponse<SellerEarningsOverview>>(
    API_ENDPOINTS.SELLER.DASHBOARD_STATS,
    {
      method: "GET",
    },
  );

  return response.data;
}
