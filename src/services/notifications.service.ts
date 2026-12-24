import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export type AppNotification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  href: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string | null;
};

type RawNotification = {
  id?: string;
  _id?: string;
  userId?: string;
  type?: string;
  title?: string;
  message?: string;
  href?: string | null;
  entityId?: string | null;
  isRead?: boolean;
  read?: boolean;
  readAt?: string | null;
  createdAt?: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type NotificationListData =
  | RawNotification[]
  | {
      notifications?: RawNotification[];
      items?: RawNotification[];
    };

function normalizeNotification(notification: RawNotification): AppNotification {
  return {
    id: String(notification.id || notification._id || ""),
    userId: String(notification.userId || ""),
    type: String(notification.type || "GENERAL"),
    title: String(notification.title || "Notification"),
    message: String(notification.message || ""),
    href: notification.href || null,
    entityId: notification.entityId || null,
    isRead:
      notification.isRead ?? notification.read ?? Boolean(notification.readAt),
    readAt: notification.readAt || null,
    createdAt: notification.createdAt || null,
  };
}

/**
 * GET MY NOTIFICATIONS
 */
export async function getMyNotifications(
  page = 1,
  limit = 8,
): Promise<AppNotification[]> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await apiRequest<ApiResponse<NotificationListData>>(
    `${API_ENDPOINTS.NOTIFICATIONS.BASE}?${query.toString()}`,
    {
      method: "GET",
    },
  );

  const rawData = response.data;

  const notifications = Array.isArray(rawData)
    ? rawData
    : rawData.notifications || rawData.items || [];

  return notifications.map(normalizeNotification);
}

/**
 * GET UNREAD NOTIFICATION COUNT
 */
export async function getUnreadNotificationCount(): Promise<number> {
  const response = await apiRequest<
    ApiResponse<
      | number
      | {
          unreadCount?: number;
          count?: number;
        }
    >
  >(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT, {
    method: "GET",
  });

  const data = response.data;

  if (typeof data === "number") {
    return Math.max(0, data);
  }

  return Math.max(0, Number(data?.unreadCount ?? data?.count ?? 0));
}

/**
 * MARK ONE NOTIFICATION AS READ
 */
export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  await apiRequest<ApiResponse<unknown>>(
    API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId),
    {
      method: "PATCH",
    },
  );
}

/**
 * MARK ALL NOTIFICATIONS AS READ
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  await apiRequest<ApiResponse<unknown>>(
    API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ,
    {
      method: "PATCH",
    },
  );
}
