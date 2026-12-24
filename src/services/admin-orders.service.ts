import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type PaginatedResponse<T> = ApiResponse<T[]> & {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;

  buyer: {
    id: string;
    name: string;
    email: string;
  };

  seller: {
    id: string;
    name: string;
  };

  product: {
    title: string;
    image: string;
    condition: string;
    categoryName: string;
    location: string;
  };

  quantity: number;
  unitPrice: number;
  totalAmount: number;
  currency: string;

  payment: {
    id: string;
    status: string;
    method: string;
    provider: string;
    transactionId: string;
    stripeCheckoutSessionId: string;
    stripePaymentIntentId: string;
    amount: number;
    currency: string;
    createdAt: string | null;
    paidAt: string | null;
  };

  deliveryInfo: unknown;
  createdAt: string | null;
  updatedAt: string | null;
  paidAt: string | null;
};

export type AdminPayment = {
  id: string;
  orderId: string;
  orderNumber: string;

  status: string;

  buyer: {
    id: string;
    name: string;
    email: string;
  };

  seller: {
    id: string;
    name: string;
  };

  product: {
    title: string;
    image: string;
  };

  amount: number;
  currency: string;

  method: string;
  provider: string;
  transactionId: string;

  stripeCheckoutSessionId: string;
  stripePaymentIntentId: string;

  createdAt: string | null;
  paidAt: string | null;
  updatedAt: string | null;

  isRefundable: boolean;

  stripeRefundId: string;
  refundStatus: string;
  refundReason: string;
  refundAmount: number;
  refundCurrency: string;
  refundRequestedAt: string | null;
  refundedAt: string | null;
};

export type AdminOrderSummary = {
  orders: {
    total: number;
    paid: number;
    cancelled: number;
  };

  payments: {
    total: number;
    pending: number;
    paid: number;
    failed: number;
    refunded: number;
    refundPending: number;
  };

  revenue: number;
  currency: string;
  generatedAt: string;
};

export type AdminPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type AdminListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentStatus?: string;
};

function buildQuery(params: AdminListParams) {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.status) {
    query.set("status", params.status);
  }

  if (params.paymentStatus) {
    query.set("paymentStatus", params.paymentStatus);
  }

  return query.toString();
}

// ==========================================
// ADMIN: GET ALL ORDERS
// ==========================================

export async function getAdminOrders(params: AdminListParams = {}) {
  const response = await apiRequest<PaginatedResponse<AdminOrder>>(
    `${API_ENDPOINTS.ADMIN.ORDERS}?${buildQuery(params)}`,
    {
      method: "GET",
    },
  );

  return {
    orders: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// ADMIN: GET SINGLE ORDER
// ==========================================

export async function getAdminOrderById(orderId: string) {
  const response = await apiRequest<ApiResponse<AdminOrder>>(
    API_ENDPOINTS.ADMIN.ORDER_BY_ID(orderId),
    {
      method: "GET",
    },
  );

  return response.data;
}

// ==========================================
// ADMIN: GET ORDER SUMMARY
// ==========================================

export async function getAdminOrderSummary() {
  const response = await apiRequest<ApiResponse<AdminOrderSummary>>(
    API_ENDPOINTS.ADMIN.ORDER_SUMMARY,
    {
      method: "GET",
    },
  );

  return response.data;
}

// ==========================================
// ADMIN: GET ALL PAYMENTS
// ==========================================

export async function getAdminPayments(params: AdminListParams = {}) {
  const response = await apiRequest<PaginatedResponse<AdminPayment>>(
    `${API_ENDPOINTS.ADMIN.PAYMENTS}?${buildQuery(params)}`,
    {
      method: "GET",
    },
  );

  return {
    payments: response.data,
    pagination: response.pagination,
  };
}

// ==========================================
// ADMIN: GET SINGLE PAYMENT
// ==========================================

export async function getAdminPaymentById(paymentId: string) {
  const response = await apiRequest<ApiResponse<AdminPayment>>(
    API_ENDPOINTS.ADMIN.PAYMENT_BY_ID(paymentId),
    {
      method: "GET",
    },
  );

  return response.data;
}

// ==========================================
// ADMIN: REFUND PAYMENT
// ==========================================

export async function refundAdminPayment(paymentId: string, reason: string) {
  const response = await apiRequest<ApiResponse<AdminPayment>>(
    API_ENDPOINTS.ADMIN.PAYMENT_REFUND(paymentId),
    {
      method: "PATCH",
      body: JSON.stringify({
        reason,
      }),
    },
  );

  return response.data;
}
