"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  CircleCheck,
  Loader2,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type AppNotification,
} from "@/services/notifications.service";

function formatNotificationTime(dateValue: string | null): string {
  if (!dateValue) return "Recently";

  const timestamp = new Date(dateValue).getTime();

  if (Number.isNaN(timestamp)) return "Recently";

  const difference = Math.max(0, Date.now() - timestamp);

  const minutes = Math.floor(difference / 60_000);
  const hours = Math.floor(difference / 3_600_000);
  const days = Math.floor(difference / 86_400_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

function getNotificationIcon(type: string) {
  const normalizedType = type.toUpperCase();

  if (
    normalizedType.includes("ORDER") ||
    normalizedType.includes("PURCHASE") ||
    normalizedType.includes("PAYMENT")
  ) {
    return ShoppingBag;
  }

  if (
    normalizedType.includes("LISTING") ||
    normalizedType.includes("PRODUCT") ||
    normalizedType.includes("SALE")
  ) {
    return Package;
  }

  return Bell;
}

export default function NotificationBell() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);
    } catch {
      // Avoid showing an error toast for background count refreshes.
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);

    try {
      const [items, count] = await Promise.all([
        getMyNotifications(1, 8),
        getUnreadNotificationCount(),
      ]);

      setNotifications(items);
      setUnreadCount(count);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load notifications.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUnreadCount();

    const interval = window.setInterval(() => {
      void refreshUnreadCount();
    }, 45_000);

    return () => window.clearInterval(interval);
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function toggleDropdown() {
    const nextState = !isOpen;

    setIsOpen(nextState);

    if (nextState) {
      void loadNotifications();
    }
  }

  async function handleNotificationClick(notification: AppNotification) {
    if (!notification.isRead) {
      try {
        await markNotificationAsRead(notification.id);

        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id ? { ...item, isRead: true } : item,
          ),
        );

        setUnreadCount((current) => Math.max(0, current - 1));
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not mark notification as read.",
        );
      }
    }

    setIsOpen(false);

    const target =
      notification.href &&
      notification.href.startsWith("/") &&
      !notification.href.startsWith("//")
        ? notification.href
        : "/dashboard";

    router.push(target);
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0 || isMarkingAll) return;

    setIsMarkingAll(true);

    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update notifications.",
      );
    } finally {
      setIsMarkingAll(false);
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        className={`relative rounded-xl p-2.5 transition ${
          isOpen
            ? "bg-[#F6F4EE] text-[#172B3A]"
            : "text-gray-500 hover:bg-[#F6F4EE] hover:text-[#172B3A]"
        }`}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#E47B5D] px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+12px)] z-[110] w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#e8e6de] bg-white shadow-[0_18px_60px_rgba(23,43,58,0.16)]">
          {/* Dropdown Header */}
          <div className="flex items-center justify-between border-b border-[#f0eee8] px-4 py-4">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#172B3A]">
                Notifications
              </h3>

              <p className="mt-0.5 text-[11px] text-gray-500">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                  : "You are all caught up"}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={isMarkingAll}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-[#526B20] transition hover:bg-[#F2F7E5] disabled:opacity-50"
                >
                  {isMarkingAll ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <CheckCheck size={13} />
                  )}
                  Mark all read
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-[#172B3A]"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-[390px] overflow-y-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center px-5 py-12">
                <Loader2 size={22} className="animate-spin text-[#7A913D]" />
                <p className="mt-3 text-xs text-gray-500">
                  Loading notifications...
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F4EE] text-[#87916E]">
                  <Bell size={20} />
                </div>

                <h4 className="mt-3 text-sm font-semibold text-[#172B3A]">
                  No notifications yet
                </h4>

                <p className="mt-1 max-w-[220px] text-xs leading-5 text-gray-500">
                  Updates about your orders, listings and account will appear
                  here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#f1efe9]">
                {notifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);

                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => void handleNotificationClick(notification)}
                      className={`flex w-full gap-3 px-4 py-3.5 text-left transition hover:bg-[#FAF9F5] ${
                        notification.isRead ? "bg-white" : "bg-[#F8FAF1]"
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          notification.isRead
                            ? "bg-[#F2F1EC] text-gray-500"
                            : "bg-[#EAF2D5] text-[#526B20]"
                        }`}
                      >
                        <Icon size={16} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs leading-5 ${
                              notification.isRead
                                ? "font-medium text-[#34434B]"
                                : "font-bold text-[#172B3A]"
                            }`}
                          >
                            {notification.title}
                          </p>

                          {!notification.isRead && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#E47B5D]" />
                          )}
                        </div>

                        <p className="mt-1 line-clamp-2 text-[11px] leading-[18px] text-gray-500">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-gray-400">
                          {formatNotificationTime(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dropdown Footer */}
          {!isLoading && notifications.length > 0 && (
            <div className="border-t border-[#f0eee8] px-4 py-3">
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
                <CircleCheck size={12} />
                Showing your latest notifications
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
