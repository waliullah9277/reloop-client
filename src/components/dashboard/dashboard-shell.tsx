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
  { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/buyer/orders", icon: ShoppingBag },
  { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
  { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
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
  { label: "My Listings", href: "/dashboard/seller/listings", icon: Package },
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
  { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
  { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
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
  { label: "User Management", href: "/dashboard/admin/users", icon: Users },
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

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent background scrolling while mobile navigation is open.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function closeMenus() {
    setMobileOpen(false);
  }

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
        className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-5"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B] text-xl font-bold text-[#172B3A]">
          R
        </div>

        <div className="min-w-0">
          <p className="font-heading text-xl font-bold text-white">ReLoop</p>
          <p className="whitespace-nowrap text-[10px] tracking-wider text-white/50">
            BUY SMART. SELL AGAIN.
          </p>
        </div>
      </Link>

      {/* Sidebar Navigation */}
      <div className="px-3 pb-6 pt-7 sm:px-4">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
          Workspace
        </p>

        <nav aria-label="Dashboard navigation" className="space-y-1">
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

                <span className="min-w-0 flex-1 truncate whitespace-nowrap">
                  {item.label}
                </span>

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
          <ArrowUpRight size={18} className="shrink-0" />
          <span>Back to Website</span>
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-400/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoggingOut ? (
            <Loader2 size={18} className="shrink-0 animate-spin" />
          ) : (
            <LogOut size={18} className="shrink-0" />
          )}

          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100dvh-76px)] w-full min-w-0 items-stretch overflow-x-clip bg-[#F6F4EE]">
      {/* Desktop Sidebar: 1280px and above */}
      <aside className="sticky top-[76px] hidden h-[calc(100dvh-76px)] w-[260px] shrink-0 self-start overflow-y-auto bg-[#172B3A] xl:block 2xl:w-[280px]">
        {sidebar}
      </aside>

      {/* Mobile and Tablet Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] xl:hidden">
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/55 backdrop-blur-[2px]"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 h-full w-[280px] max-w-[88vw] overflow-y-auto overscroll-contain bg-[#172B3A] shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-6 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <X size={21} />
            </button>

            {sidebar}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 w-full flex-1">
        <header className="relative z-30 flex min-h-20 w-full min-w-0 items-center justify-between gap-2 border-b border-[#e8e6de] bg-white px-3 py-3 sm:px-5 xl:px-7 2xl:px-9">
          {/* Page Heading */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Open dashboard navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#172B3A] transition hover:bg-[#F6F4EE] xl:hidden"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-heading text-base font-bold text-[#172B3A] sm:text-xl">
                {title}
              </h1>

              <p className="hidden max-w-full truncate text-xs text-gray-500 sm:block">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              href="/products"
              aria-label="Browse products"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-[#F6F4EE] hover:text-[#172B3A]"
            >
              <Search size={19} />
            </Link>

            <NotificationBell />
          </div>
        </header>

        {/* Page Content */}
        <div className="mx-auto w-full min-w-0 max-w-[1500px] p-3 sm:p-5 xl:p-7 2xl:p-9">
          {children}
        </div>
      </main>
    </div>
  );
}
