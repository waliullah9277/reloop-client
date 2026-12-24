"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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
  Bell,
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
  type LucideIcon,
} from "lucide-react";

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
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <div className="flex min-h-full flex-col">
      <Link
        href="/"
        className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B] text-xl font-bold text-[#172B3A]">
          R
        </div>

        <div>
          <p className="font-heading text-xl font-bold text-white">ReLoop</p>

          <p className="text-[10px] tracking-wider text-white/50">
            BUY SMART. SELL AGAIN.
          </p>
        </div>
      </Link>

      <div className="px-4 pb-6 pt-7">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
          Workspace
        </p>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D7F36B] text-[#172B3A]"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {isActive && <ArrowUpRight size={15} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowUpRight size={18} />
          Back to Website
        </Link>

        <button
          type="button"
          disabled
          title="Logout will be connected during authentication testing"
          className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/35"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100dvh-76px)] w-full min-w-0 items-stretch bg-[#F6F4EE]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-[76px] hidden h-[calc(100dvh-76px)] w-[260px] shrink-0 self-start overflow-y-auto bg-[#172B3A] lg:block">
        {sidebar}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute left-0 top-0 h-full w-[280px] max-w-[85vw] overflow-y-auto bg-[#172B3A]">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-6 z-10 text-white"
            >
              <X size={22} />
            </button>

            {sidebar}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 w-full flex-1">
        <header className="relative z-30 flex h-20 items-center justify-between border-b border-[#e8e6de] bg-white px-4 sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[#172B3A] transition hover:bg-[#F6F4EE] lg:hidden"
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

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/products"
              aria-label="Browse products"
              className="rounded-xl p-2.5 text-gray-500 transition hover:bg-[#F6F4EE] hover:text-[#172B3A]"
            >
              <Search size={19} />
            </Link>

            <button
              type="button"
              aria-label="Notifications"
              disabled
              title="Notifications will be connected later"
              className="cursor-not-allowed rounded-xl p-2.5 text-gray-400"
            >
              <Bell size={19} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D7F36B] text-sm font-bold text-[#172B3A]">
              R
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1500px] p-4 sm:p-7 lg:p-9">
          {children}
        </div>
      </main>
    </div>
  );
}
