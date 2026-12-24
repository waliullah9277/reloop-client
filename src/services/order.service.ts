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
  buyerName?: string;
  buyerEmail?: string;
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

export interface SellerOrdersResponse {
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

export interface UpdateOrderStatusResponse {
  success: boolean;
  message: string;
  data: BuyerOrder;
}

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName: string;
  sellerId: string;
  listingId: string;
  listingTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewStatusResponse {
  success: boolean;
  message: string;
  data: {
    delivered: boolean;
    reviewed: boolean;
    review: Review | null;
  };
}

export interface MyReviewsResponse {
  success: boolean;
  message: string;
  data: {
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface CreateReviewResponse {
  success: boolean;
  message: string;
  data: Review;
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

export async function markOrderAsDelivered(
  orderId: string,
): Promise<UpdateOrderStatusResponse> {
  return apiRequest<UpdateOrderStatusResponse>(
    API_ENDPOINTS.BUYER.ORDER_DELIVERED(orderId),
    {
      method: "PATCH",
      requiresAuth: true,
    },
  );
}

/* SELLER ORDER MANAGEMENT */

export async function getSellerOrders(
  page = 1,
  limit = 50,
  status?: OrderStatus | "ALL",
): Promise<SellerOrdersResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status && status !== "ALL") {
    params.set("status", status);
  }

  return apiRequest<SellerOrdersResponse>(
    `${API_ENDPOINTS.SELLER.ORDERS}?${params.toString()}`,
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}

export async function getSellerOrderById(
  orderId: string,
): Promise<OrderDetailsResponse> {
  return apiRequest<OrderDetailsResponse>(
    API_ENDPOINTS.SELLER.ORDER_BY_ID(orderId),
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}

export async function updateSellerOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<UpdateOrderStatusResponse> {
  return apiRequest<UpdateOrderStatusResponse>(
    API_ENDPOINTS.SELLER.ORDER_STATUS(orderId),
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
      requiresAuth: true,
    },
  );
}

/* BUYER REVIEW MANAGEMENT */

export async function getOrderReviewStatus(
  orderId: string,
): Promise<ReviewStatusResponse> {
  return apiRequest<ReviewStatusResponse>(
    API_ENDPOINTS.REVIEWS.ORDER_STATUS(orderId),
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}

export async function createReview(payload: {
  orderId: string;
  rating: number;
  comment: string;
}): Promise<CreateReviewResponse> {
  return apiRequest<CreateReviewResponse>(API_ENDPOINTS.REVIEWS.BASE, {
    method: "POST",
    body: JSON.stringify(payload),
    requiresAuth: true,
  });
}

export async function getMyReviews(
  page = 1,
  limit = 10,
): Promise<MyReviewsResponse> {
  return apiRequest<MyReviewsResponse>(
    `${API_ENDPOINTS.REVIEWS.MY_REVIEWS}?page=${page}&limit=${limit}`,
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}
