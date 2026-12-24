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
  | "PENDING_PAYMENT"
  | "PLACED"
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED";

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
  paymentMethod: "STRIPE";
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

/* -------------------------------------------------------
   BUYER DASHBOARD TYPES
------------------------------------------------------- */

export interface BuyerDashboardStats {
  totalOrders: number;
  totalSpent: number;
  activeOrders: number;
  completedOrders: number;
  wishlistCount: number;
  totalReviews: number;
}

export interface BuyerDashboardRecentOrder {
  id: string;
  orderNumber: string;

  product: {
    title: string;
    image: string;
    categoryName: string;
  };

  totalAmount: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string | null;
}

export interface BuyerDashboardRecentReview {
  id: string;
  listingId: string;
  listingTitle: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: string | null;
}

export interface BuyerDashboardOverview {
  success: boolean;
  message: string;

  data: {
    buyer: {
      name: string;
    };

    stats: BuyerDashboardStats;

    recentOrders: BuyerDashboardRecentOrder[];

    recentReviews: BuyerDashboardRecentReview[];
  };
}

/* -------------------------------------------------------
   CHECKOUT PREPARATION TYPES
------------------------------------------------------- */

export interface PrepareCheckoutResponse {
  success: boolean;
  message: string;

  data: {
    status: "READY" | "PAID" | "PROCESSING";
    paymentId?: string;
    orderId?: string;
    orderNumber?: string;
  };
}

/* -------------------------------------------------------
   CHECKOUT TYPES
------------------------------------------------------- */

export interface CheckoutSessionResponse {
  success: boolean;
  message: string;

  data: {
    paymentId: string;
    buyerEmail: string;
    checkoutUrl: string;
    sessionId: string;
    amount: number;
    currency: string;
  };
}

export interface PaymentSessionStatusResponse {
  success: boolean;
  message: string;

  data: {
    orderId: string;
    orderNumber: string;
    buyerEmail: string;
    productTitle: string;
    amount: number;
    currency: string;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    stripeSessionStatus: string;
    stripePaymentStatus: string;
  };
}

export interface CancelCheckoutSessionResponse {
  success: boolean;
  message: string;

  data: {
    paymentId: string;
    paymentStatus: PaymentStatus;
    orderId: string;
    orderNumber: string;
  };
}

/* -------------------------------------------------------
   ORDER RESPONSE TYPES
------------------------------------------------------- */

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

/* -------------------------------------------------------
   REVIEW TYPES
------------------------------------------------------- */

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

/* -------------------------------------------------------
   BUYER DASHBOARD API
------------------------------------------------------- */

export async function getBuyerDashboardOverview(): Promise<BuyerDashboardOverview> {
  return apiRequest<BuyerDashboardOverview>(API_ENDPOINTS.BUYER.DASHBOARD, {
    method: "GET",
    requiresAuth: true,
  });
}

/* -------------------------------------------------------
   PREPARE CHECKOUT
------------------------------------------------------- */

export async function prepareCheckoutForListing(
  listingId: string,
): Promise<PrepareCheckoutResponse> {
  return apiRequest<PrepareCheckoutResponse>(
    API_ENDPOINTS.PAYMENTS.PREPARE_CHECKOUT(listingId),
    {
      method: "POST",
      requiresAuth: true,
    },
  );
}

/* -------------------------------------------------------
   STRIPE CHECKOUT API
------------------------------------------------------- */

export async function createStripeCheckoutSession(payload: {
  listingId: string;
  deliveryInfo: DeliveryInfo;
}): Promise<CheckoutSessionResponse> {
  return apiRequest<CheckoutSessionResponse>(
    API_ENDPOINTS.PAYMENTS.CHECKOUT_SESSION,
    {
      method: "POST",
      body: JSON.stringify(payload),
      requiresAuth: true,
    },
  );
}

export async function getStripeSessionStatus(
  sessionId: string,
): Promise<PaymentSessionStatusResponse> {
  return apiRequest<PaymentSessionStatusResponse>(
    API_ENDPOINTS.PAYMENTS.SESSION_STATUS(sessionId),
    {
      method: "GET",
      requiresAuth: true,
    },
  );
}

export async function cancelStripeCheckoutSession(payload: {
  paymentId?: string;
  orderId?: string;
}): Promise<CancelCheckoutSessionResponse> {
  return apiRequest<CancelCheckoutSessionResponse>(
    API_ENDPOINTS.PAYMENTS.CANCEL_SESSION,
    {
      method: "POST",
      body: JSON.stringify(payload),
      requiresAuth: true,
    },
  );
}

/* -------------------------------------------------------
   BUYER ORDER MANAGEMENT
------------------------------------------------------- */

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

/* -------------------------------------------------------
   SELLER ORDER MANAGEMENT
------------------------------------------------------- */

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

/* -------------------------------------------------------
   BUYER REVIEW MANAGEMENT
------------------------------------------------------- */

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
