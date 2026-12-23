const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ENDPOINTS = {
  ADMIN: {
    DASHBOARD_STATS: `${API_BASE_URL}/api/admin/dashboard/stats`,
  },

  AUTH: {
    ME: `${API_BASE_URL}/api/me`,
  },

  SELLER: {},

  BUYER: {},
} as const;
