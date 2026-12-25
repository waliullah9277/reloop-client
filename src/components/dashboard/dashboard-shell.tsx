"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  Heart,
  Star,
  UserRound,
  Menu,
  X,
  Search,
  LogOut,
  ArrowUpRight,
  Package,
  PlusCircle,
  Wallet,
  Store,
  Users,
  UserCheck,
  Tags,
  CreditCard,
  ChartNoAxesCombined,
  Loader2,
  type LucideIcon,
} from "lucide-react";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

import NotificationBell from "@/components/dashboard/notification-bell";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type DashboardShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  navItems: DashboardNavItem[];
};

export const buyerNavItems: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/buyer",
    icon: LayoutDashboard,
  },
  {
    label: "My Orders",
    href: "/dashboard/buyer/orders",
    icon: ShoppingBag,
  },
  {
    label: "Wishlist",
    href: "/dashboard/buyer/wishlist",
    icon: Heart,
  },
  {
    label: "My Reviews",
    href: "/dashboard/buyer/reviews",
    icon: Star,
  },
  {
    label: "Become a Seller",
    href: "/dashboard/buyer/become-seller",
    icon: Store,
  },
  {
    label: "Profile & Settings",
    href: "/dashboard/buyer/profile",
    icon: UserRound,
  },
];

export const sellerNavItems: DashboardNavItem[] = [
  {
    label: "Overview & Analytics",
    href: "/dashboard/seller",
    icon: LayoutDashboard,
  },
  {
    label: "My Listings",
    href: "/dashboard/seller/listings",
    icon: Package,
  },
  {
    label: "Add New Product",
    href: "/dashboard/seller/add-product",
    icon: PlusCircle,
  },
  {
    label: "Orders & Sales",
    href: "/dashboard/seller/orders",
    icon: ShoppingBag,
  },
  {
    label: "My Purchases",
    href: "/dashboard/seller/purchases",
    icon: ShoppingCart,
  },
  {
    label: "Earnings",
    href: "/dashboard/seller/earnings",
    icon: Wallet,
  },
  {
    label: "Reviews",
    href: "/dashboard/seller/reviews",
    icon: Star,
  },
  {
    label: "Profile Management",
    href: "/dashboard/seller/settings",
    icon: Store,
  },
];

export const adminNavItems: DashboardNavItem[] = [
  {
    label: "Platform Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "User Management",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Seller Applications",
    href: "/dashboard/admin/seller-applications",
    icon: UserCheck,
  },
  {
    label: "Category Management",
    href: "/dashboard/admin/categories",
    icon: Tags,
  },
  {
    label: "Listing Management",
    href: "/dashboard/admin/listings",
    icon: Package,
  },
  {
    label: "Orders Management",
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Payment Transactions",
    href: "/dashboard/admin/orders/payments",
    icon: CreditCard,
  },
  {
    label: "Review Moderation",
    href: "/dashboard/admin/reviews",
    icon: Star,
  },
  {
    label: "Reports & Analytics",
    href: "/dashboard/admin/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function DashboardShell({
  children,
  title,
  subtitle,
  navItems,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Close mobile navigation after route change.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent background scrolling when mobile sidebar is open.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

  function closeMenus() {
    setMobileOpen(false);
  }

  // Better Auth logout.
  async function handleLogout() {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Logout failed. Please try again.");
        return;
      }

      closeMenus();

      toast.success("You have been logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Dashboard logout error:", error);

      toast.error("Something went wrong while logging out.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebar = (
    <div className="flex min-h-full flex-col">
      {/* Sidebar Brand */}

      <Link
        href="/"
        onClick={closeMenus}
        className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B] text-xl font-bold text-[#172B3A]">
          R
        </div>

        <div className="min-w-0">
          <p className="font-heading text-xl font-bold text-white">ReLoop</p>

          <p className="text-[10px] tracking-wider text-white/50">
            BUY SMART. SELL AGAIN.
          </p>
        </div>
      </Link>

      {/* Sidebar Navigation */}

      <div className="px-4 pb-6 pt-7">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
          Workspace
        </p>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard/buyer" &&
                item.href !== "/dashboard/seller" &&
                item.href !== "/dashboard/admin" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D7F36B] text-[#172B3A]"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} className="shrink-0" />

                <span className="min-w-0 truncate">{item.label}</span>

                {isActive && (
                  <ArrowUpRight size={15} className="ml-auto shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Actions */}

      <div className="mt-auto border-t border-white/10 p-4">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowUpRight size={18} />
          Back to Website
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-400/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoggingOut ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}

          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100dvh-76px)] w-full min-w-0 items-stretch overflow-x-clip bg-[#F6F4EE]">
      {/* Desktop Sidebar - Original Design */}

      <aside className="sticky top-[76px] hidden h-[calc(100dvh-76px)] w-[260px] shrink-0 self-start overflow-y-auto bg-[#172B3A] lg:block">
        {sidebar}
      </aside>

      {/* Mobile Sidebar - Original Drawer Design */}

      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute left-0 top-0 h-full w-[280px] max-w-[85vw] overflow-y-auto overscroll-contain bg-[#172B3A] shadow-2xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-6 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-white transition hover:bg-white/10"
            >
              <X size={22} />
            </button>

            {sidebar}
          </aside>
        </div>
      )}

      {/* Main Content */}

      <main className="min-w-0 w-full flex-1">
        {/* Dashboard Header */}

        <header className="relative z-30 flex h-20 min-w-0 items-center justify-between gap-2 border-b border-[#e8e6de] bg-white px-4 sm:px-7 lg:px-9">
          {/* Page Heading */}

          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="shrink-0 rounded-lg p-2 text-[#172B3A] transition hover:bg-[#F6F4EE] lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-heading text-lg font-bold text-[#172B3A] sm:text-xl">
                {title}
              </h1>

              <p className="hidden truncate text-xs text-gray-500 sm:block">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Header Actions */}

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              href="/products"
              aria-label="Browse products"
              className="shrink-0 rounded-xl p-2.5 text-gray-500 transition hover:bg-[#F6F4EE] hover:text-[#172B3A]"
            >
              <Search size={19} />
            </Link>

            <NotificationBell />
          </div>
        </header>

        {/* Responsive Page Content */}

        <div className="mx-auto w-full min-w-0 max-w-[1500px] p-4 sm:p-7 lg:p-9">
          <div className="w-full min-w-0">{children}</div>
        </div>
      </main>
    </div>
  );
}
