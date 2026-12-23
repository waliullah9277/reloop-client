import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

export interface DeliveryInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
  note?: string;
}

export type OrderStatus =
  | "PLACED"
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderProduct {
  title: string;
  image: string;
  condition: string;
  categoryName: string;
  location: string;
}

export interface BuyerOrder {
  id: string;
  orderNumber: string;
  buyerId: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  product: OrderProduct;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  currency: string;
  deliveryInfo: DeliveryInfo;
  paymentMethod: "COD";
  paymentStatus: "PENDING" | "PAID";
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: BuyerOrder;
}

export interface MyOrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: BuyerOrder[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface OrderDetailsResponse {
  success: boolean;
  message: string;
  data: BuyerOrder;
}

export async function createOrder(payload: {
  listingId: string;
  deliveryInfo: DeliveryInfo;
}): Promise<CreateOrderResponse> {
  return apiRequest<CreateOrderResponse>(API_ENDPOINTS.BUYER.ORDERS, {
    method: "POST",
    body: JSON.stringify(payload),
    requiresAuth: true,
  });
}

export async function getMyOrders(
  page = 1,
  limit = 10,
): Promise<MyOrdersResponse> {
  return apiRequest<MyOrdersResponse>(
    `${API_ENDPOINTS.BUYER.MY_ORDERS}?page=${page}&limit=${limit}`,
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}

export async function getOrderById(
  orderId: string,
): Promise<OrderDetailsResponse> {
  return apiRequest<OrderDetailsResponse>(
    API_ENDPOINTS.BUYER.ORDER_BY_ID(orderId),
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}
