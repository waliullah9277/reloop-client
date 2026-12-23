import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Wallet,
  ChartNoAxesCombined,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Store,
  Clock3,
  CircleDollarSign,
} from "lucide-react";

const stats = [
  {
    title: "Active Listings",
    description: "Your published products",
    icon: Package,
  },
  {
    title: "Pending Orders",
    description: "Orders waiting for action",
    icon: ShoppingBag,
  },
  {
    title: "Total Earnings",
    description: "Your sales revenue",
    icon: Wallet,
  },
  {
    title: "Store Performance",
    description: "Your overall activity",
    icon: ChartNoAxesCombined,
  },
];

const quickActions = [
  {
    title: "Add New Product",
    description: "List a product for buyers",
    href: "/dashboard/seller/add-product",
    icon: Plus,
    color: "bg-[#D7F36B]",
  },
  {
    title: "Manage Listings",
    description: "View and manage your products",
    href: "/dashboard/seller/listings",
    icon: Package,
    color: "bg-blue-100",
  },
  {
    title: "Manage Orders",
    description: "Review your customer orders",
    href: "/dashboard/seller/orders",
    icon: ShoppingBag,
    color: "bg-orange-100",
  },
];

export default function SellerDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl bg-[#172B3A] p-6 text-white sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#D7F36B]">
            <Store size={14} />
            Seller Workspace
          </div>

          <h2 className="font-heading text-2xl font-bold sm:text-3xl">
            Welcome to Your Store!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
            Manage your product listings, track customer orders, and grow your
            business with ReLoop. Everything you need to manage your store is
            right here.
          </p>

          <Link
            href="/dashboard/seller/add-product"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D7F36B] px-5 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#c8e65d]"
          >
            <Plus size={18} />
            Add Your First Product
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/5" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Store Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick look at your store activity.
            </p>
          </div>

          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-500">
            Overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                    <Icon size={21} />
                  </div>

                  <span className="text-2xl font-bold text-[#172B3A]">—</span>
                </div>

                <h3 className="mt-5 font-semibold text-[#172B3A]">
                  {stat.title}
                </h3>

                <p className="mt-1 text-xs text-gray-500">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h2 className="font-heading text-lg font-bold text-[#172B3A]">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Quickly access your important seller tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.color} text-[#172B3A]`}
                >
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#172B3A]">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {action.description}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#172B3A]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-[#eae8df] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae8df] p-5 sm:p-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Recent Orders
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep track of your latest customer orders.
            </p>
          </div>

          <Link
            href="/dashboard/seller/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] transition hover:text-[#829c24]"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EE] text-[#172B3A]">
            <ShoppingBag size={28} />
          </div>

          <h3 className="mt-5 font-semibold text-[#172B3A]">No Orders Yet</h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Your customer orders will appear here once buyers start purchasing
            your products.
          </p>
        </div>
      </section>

      {/* Store Activity */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Clock3 size={21} />
            </div>

            <div>
              <h3 className="font-semibold text-[#172B3A]">Store Activity</h3>
              <p className="text-xs text-gray-500">Your latest store updates</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F6F4EE] px-4 py-7 text-center">
            <p className="text-sm text-gray-500">
              Your store activity will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6d9] text-[#60751d]">
              <CircleDollarSign size={21} />
            </div>

            <div>
              <h3 className="font-semibold text-[#172B3A]">
                Earnings Overview
              </h3>
              <p className="text-xs text-gray-500">Track your store earnings</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F6F4EE] px-4 py-7 text-center">
            <p className="text-sm text-gray-500">
              Your earnings information will appear here.
            </p>
          </div>

          <Link
            href="/dashboard/seller/earnings"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] hover:text-[#829c24]"
          >
            View Earnings
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
