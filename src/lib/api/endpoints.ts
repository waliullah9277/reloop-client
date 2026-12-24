// src/lib/api/endpoints.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ENDPOINTS = {
  ADMIN: {
    DASHBOARD_STATS: `${API_BASE_URL}/api/admin/dashboard/stats`,

    PROFILE: `${API_BASE_URL}/api/admin/profile`,

    USERS: `${API_BASE_URL}/api/admin/users`,
    USER_BAN: (userId: string) =>
      `${API_BASE_URL}/api/admin/users/${encodeURIComponent(userId)}/ban`,

    SELLER_APPLICATIONS: `${API_BASE_URL}/api/admin/seller-applications`,
    SELLER_APPLICATION_STATUS: (userId: string) =>
      `${API_BASE_URL}/api/admin/seller-applications/${encodeURIComponent(userId)}/status`,
    SELLER_APPLICATION_DOCUMENT: (userId: string) =>
      `${API_BASE_URL}/api/admin/seller-applications/${encodeURIComponent(userId)}/document`,

    CATEGORIES: `${API_BASE_URL}/api/admin/categories`,
    CATEGORY_BY_ID: (id: string) =>
      `${API_BASE_URL}/api/admin/categories/${encodeURIComponent(id)}`,
    CATEGORY_STATUS: (id: string) =>
      `${API_BASE_URL}/api/admin/categories/${encodeURIComponent(id)}/status`,

    LISTINGS: `${API_BASE_URL}/api/admin/listings`,
    LISTING_BY_ID: (id: string) =>
      `${API_BASE_URL}/api/admin/listings/${encodeURIComponent(id)}`,
    LISTING_STATUS: (id: string) =>
      `${API_BASE_URL}/api/admin/listings/${encodeURIComponent(id)}/status`,
    LISTING_REMOVE: (id: string) =>
      `${API_BASE_URL}/api/admin/listings/${encodeURIComponent(id)}/remove`,

    ORDERS: `${API_BASE_URL}/api/admin/orders`,
    ORDER_SUMMARY: `${API_BASE_URL}/api/admin/orders/summary`,
    ORDER_BY_ID: (orderId: string) =>
      `${API_BASE_URL}/api/admin/orders/${encodeURIComponent(orderId)}`,

    PAYMENTS: `${API_BASE_URL}/api/admin/orders/payments`,
    PAYMENT_BY_ID: (paymentId: string) =>
      `${API_BASE_URL}/api/admin/orders/payments/${encodeURIComponent(paymentId)}`,
    PAYMENT_REFUND: (paymentId: string) =>
      `${API_BASE_URL}/api/admin/orders/payments/${encodeURIComponent(paymentId)}/refund`,

    REVIEWS: `${API_BASE_URL}/api/admin/reviews`,
    REVIEW_SUMMARY: `${API_BASE_URL}/api/admin/reviews/summary`,
    REVIEW_BY_ID: (reviewId: string) =>
      `${API_BASE_URL}/api/admin/reviews/${encodeURIComponent(reviewId)}`,

    REPORTS: `${API_BASE_URL}/api/admin/reports`,
  },

  SELLER_APPLICATIONS: {
    BASE: `${API_BASE_URL}/api/seller-applications`,
    MY_APPLICATION: `${API_BASE_URL}/api/seller-applications/me`,
  },

  PUBLIC: {
    LISTINGS: `${API_BASE_URL}/api/listings`,
    LISTING_BY_ID: (id: string) =>
      `${API_BASE_URL}/api/listings/${encodeURIComponent(id)}`,
    LISTING_REVIEWS: (listingId: string) =>
      `${API_BASE_URL}/api/listings/${encodeURIComponent(listingId)}/reviews`,
  },

  CATEGORIES: {
    ACTIVE: `${API_BASE_URL}/api/categories/active`,
  },

  SELLER: {
    DASHBOARD_STATS: `${API_BASE_URL}/api/seller/dashboard/stats`,
    PROFILE: `${API_BASE_URL}/api/seller/profile`,
    LISTINGS: `${API_BASE_URL}/api/seller/listings`,
    ORDERS: `${API_BASE_URL}/api/seller/orders`,
    ORDER_BY_ID: (orderId: string) =>
      `${API_BASE_URL}/api/seller/orders/${encodeURIComponent(orderId)}`,
    ORDER_STATUS: (orderId: string) =>
      `${API_BASE_URL}/api/seller/orders/${encodeURIComponent(orderId)}/status`,
  },

  BUYER: {
    PROFILE: `${API_BASE_URL}/api/buyer/profile`,

    DASHBOARD: `${API_BASE_URL}/api/orders/dashboard`,
    MY_ORDERS: `${API_BASE_URL}/api/orders/my-orders`,
    ORDER_BY_ID: (id: string) =>
      `${API_BASE_URL}/api/orders/${encodeURIComponent(id)}`,
    ORDER_DELIVERED: (id: string) =>
      `${API_BASE_URL}/api/orders/${encodeURIComponent(id)}/delivered`,
  },

  WISHLIST: {
    BASE: `${API_BASE_URL}/api/wishlist`,
    ITEM: (listingId: string) =>
      `${API_BASE_URL}/api/wishlist/${encodeURIComponent(listingId)}`,
  },

  PAYMENTS: {
    PREPARE_CHECKOUT: (listingId: string) =>
      `${API_BASE_URL}/api/payments/prepare/${encodeURIComponent(listingId)}`,
    CHECKOUT_SESSION: `${API_BASE_URL}/api/payments/checkout-session`,
    SESSION_STATUS: (sessionId: string) =>
      `${API_BASE_URL}/api/payments/session/${encodeURIComponent(sessionId)}`,
    CANCEL_SESSION: `${API_BASE_URL}/api/payments/cancel-session`,
  },

  REVIEWS: {
    BASE: `${API_BASE_URL}/api/reviews`,
    MY_REVIEWS: `${API_BASE_URL}/api/reviews/my-reviews`,
    ORDER_STATUS: (orderId: string) =>
      `${API_BASE_URL}/api/reviews/order/${encodeURIComponent(orderId)}/status`,
    SELLER_REVIEWS: (sellerId: string) =>
      `${API_BASE_URL}/api/sellers/${encodeURIComponent(sellerId)}/reviews`,
  },

  NOTIFICATIONS: {
    BASE: `${API_BASE_URL}/api/notifications`,
    UNREAD_COUNT: `${API_BASE_URL}/api/notifications/unread-count`,
    MARK_READ: (notificationId: string) =>
      `${API_BASE_URL}/api/notifications/${encodeURIComponent(notificationId)}/read`,
    MARK_ALL_READ: `${API_BASE_URL}/api/notifications/read-all`,
  },

  AUTH: {
    ME: `${API_BASE_URL}/api/me`,
  },
} as const;
