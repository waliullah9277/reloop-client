import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Clock3,
  ChartNoAxesCombined,
  UserPlus,
  ClipboardList,
  Tags,
  AlertCircle,
} from "lucide-react";

const overviewStats = [
  {
    title: "Total Users",
    value: "—",
    description: "Registered marketplace users",
    icon: Users,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Total Sellers",
    value: "—",
    description: "Active seller accounts",
    icon: Store,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    title: "Total Listings",
    value: "—",
    description: "Products on ReLoop",
    icon: Package,
    iconBg: "bg-lime-50",
    iconColor: "text-lime-700",
  },
  {
    title: "Total Orders",
    value: "—",
    description: "Marketplace transactions",
    icon: ShoppingBag,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

const quickActions = [
  {
    title: "Manage Users",
    description: "View and manage user accounts",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Seller Applications",
    description: "Review seller registration requests",
    href: "/dashboard/admin/seller-applications",
    icon: UserPlus,
  },
  {
    title: "Manage Listings",
    description: "Monitor marketplace products",
    href: "/dashboard/admin/listings",
    icon: Package,
  },
  {
    title: "Manage Categories",
    description: "Organize product categories",
    href: "/dashboard/admin/categories",
    icon: Tags,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl bg-[#172B3A] p-6 text-white sm:p-8 lg:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#D7F36B]/10 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#D7F36B]">
              <ShieldCheck size={15} />
              Administrator Workspace
            </div>

            <h2 className="font-heading text-2xl font-bold sm:text-3xl lg:text-4xl">
              Welcome to ReLoop Admin!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
              Manage your marketplace, monitor platform activity, and keep the
              ReLoop community running smoothly.
            </p>
          </div>

          <Link
            href="/dashboard/admin/users"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D7F36B] px-5 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-[#c8e65d]"
          >
            Manage Platform
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h3 className="font-heading text-xl font-bold text-[#172B3A]">
            Platform Overview
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            A quick look at your marketplace performance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overviewStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                  >
                    <Icon size={23} />
                  </div>
                  <ArrowUpRight size={18} className="text-gray-300" />
                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h4 className="mt-1 text-3xl font-bold text-[#172B3A]">
                  {stat.value}
                </h4>

                <p className="mt-2 text-xs text-gray-400">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h3 className="font-heading text-xl font-bold text-[#172B3A]">
            Quick Management
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Quickly access important administration tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center justify-between rounded-2xl border border-[#eae8df] bg-white p-5 transition hover:border-[#D7F36B] hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A] transition group-hover:bg-[#D7F36B]">
                    <Icon size={22} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#172B3A]">
                      {action.title}
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      {action.description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={19}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#172B3A]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Platform Activity */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                Recent Platform Activity
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Latest updates from your marketplace.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ChartNoAxesCombined size={21} />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F6F4EE] text-gray-400">
              <ClipboardList size={26} />
            </div>

            <h4 className="mt-4 font-semibold text-[#172B3A]">
              No Activity Yet
            </h4>

            <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
              Platform activity and recent updates will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8df] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                Pending Tasks
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Items that may require your attention.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <AlertCircle size={21} />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <Link
              href="/dashboard/admin/seller-applications"
              className="flex items-center justify-between rounded-xl bg-[#F6F4EE] p-4 transition hover:bg-[#eeece3]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-orange-500">
                  <Clock3 size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#172B3A]">
                    Seller Applications
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Review pending applications
                  </p>
                </div>
              </div>

              <ArrowRight size={18} className="text-gray-400" />
            </Link>

            <Link
              href="/dashboard/admin/listings"
              className="flex items-center justify-between rounded-xl bg-[#F6F4EE] p-4 transition hover:bg-[#eeece3]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-500">
                  <Package size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#172B3A]">
                    Product Listings
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Review marketplace listings
                  </p>
                </div>
              </div>

              <ArrowRight size={18} className="text-gray-400" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
