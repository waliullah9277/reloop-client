const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ENDPOINTS = {
  ADMIN: {
    DASHBOARD_STATS: `${API_BASE_URL}/api/admin/dashboard/stats`,

    USERS: `${API_BASE_URL}/api/admin/users`,
    USER_BAN: (userId: string) =>
      `${API_BASE_URL}/api/admin/users/${encodeURIComponent(userId)}/ban`,

    SELLER_APPLICATIONS: `${API_BASE_URL}/api/admin/seller-applications`,
    SELLER_APPLICATION_STATUS: (userId: string) =>
      `${API_BASE_URL}/api/admin/seller-applications/${encodeURIComponent(userId)}/status`,

    CATEGORIES: `${API_BASE_URL}/api/admin/categories`,
    CATEGORY_BY_ID: (categoryId: string) =>
      `${API_BASE_URL}/api/admin/categories/${encodeURIComponent(categoryId)}`,
    CATEGORY_STATUS: (categoryId: string) =>
      `${API_BASE_URL}/api/admin/categories/${encodeURIComponent(categoryId)}/status`,
  },

  SELLER: {
    DASHBOARD_STATS: `${API_BASE_URL}/api/seller/dashboard/stats`,
  },

  AUTH: {
    ME: `${API_BASE_URL}/api/me`,
  },

  BUYER: {},
} as const;
