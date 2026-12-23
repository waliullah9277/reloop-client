import Link from "next/link";
import {
  ArrowUpRight,
  ShoppingBag,
  Heart,
  PackageCheck,
  Star,
  Search,
  Plus,
  Clock3,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const stats = [
  {
    label: "Total Orders",
    value: "12",
    note: "2 currently active",
    icon: ShoppingBag,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-700",
  },
  {
    label: "Wishlist Items",
    value: "08",
    note: "Items saved for later",
    icon: Heart,
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
  },
  {
    label: "Completed Orders",
    value: "10",
    note: "Successfully delivered",
    icon: PackageCheck,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-700",
  },
  {
    label: "Your Reviews",
    value: "06",
    note: "Help others shop better",
    icon: Star,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
];

const recentOrders = [
  {
    id: "RL-2026-0012",
    product: "Wireless Headphones",
    category: "Electronics",
    price: "৳2,450",
    date: "Dec 20, 2026",
    status: "Delivered",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&h=160&fit=crop",
  },
  {
    id: "RL-2026-0011",
    product: "Minimal Desk Lamp",
    category: "Home & Living",
    price: "৳1,200",
    date: "Dec 18, 2026",
    status: "Processing",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=160&h=160&fit=crop",
  },
  {
    id: "RL-2026-0010",
    product: "Classic Backpack",
    category: "Fashion",
    price: "৳1,850",
    date: "Dec 15, 2026",
    status: "Delivered",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=160&h=160&fit=crop",
  },
];

const quickActions = [
  {
    title: "Explore Products",
    description: "Find something worth keeping.",
    href: "/products",
    icon: Search,
  },
  {
    title: "My Wishlist",
    description: "Your saved finds in one place.",
    href: "/dashboard/buyer/wishlist",
    icon: Heart,
  },
  {
    title: "My Orders",
    description: "Track your purchases.",
    href: "/dashboard/buyer/orders",
    icon: ShoppingBag,
  },
];

export default function BuyerDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-3xl bg-[#172B3A] p-6 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#D7F36B]/10 blur-2xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#D7F36B]">
            <Sparkles size={14} />
            YOUR RELOOP SPACE
          </div>

          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, Shopper!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-7 text-white/70 sm:text-base">
            Good to see you again. Discover great finds, keep track of your
            orders, and make every purchase count.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D7F36B] px-5 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-white"
          >
            Explore marketplace
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
            Your activity
          </h2>
          <p className="mt-1 text-sm text-[#65717A]">
            A quick look at your marketplace journey.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E2E0D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#65717A]">
                    {stat.label}
                  </span>
                  <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                    <Icon size={19} className={stat.iconColor} />
                  </div>
                </div>

                <p className="mt-5 font-heading text-3xl font-bold text-[#172B3A]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#899198]">{stat.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Orders and quick actions */}
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <section className="min-w-0 rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
                Recent orders
              </h2>
              <p className="mt-1 text-sm text-[#65717A]">
                Keep track of your latest purchases.
              </p>
            </div>

            <Link
              href="/dashboard/buyer/orders"
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#172B3A] hover:text-[#72958B]"
            >
              View all <ChevronRight size={16} />
            </Link>
          </div>

          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-3 rounded-xl border border-[#EEECE5] p-3 sm:flex-row sm:items-center"
              >
                <img
                  src={order.image}
                  alt={order.product}
                  className="h-16 w-16 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#172B3A]">
                    {order.product}
                  </h3>
                  <p className="mt-1 text-xs text-[#899198]">
                    {order.category} · {order.id}
                  </p>
                  <p className="mt-1 text-xs text-[#65717A]">
                    <Clock3 className="mr-1 inline" size={12} />
                    {order.date}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <p className="text-sm font-bold text-[#172B3A]">
                    {order.price}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.status === "Delivered"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/dashboard/buyer/orders"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E0D8] py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE]"
          >
            See all orders
            <ArrowUpRight size={16} />
          </Link>
        </section>

        {/* Quick actions */}
        <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="font-heading text-xl font-semibold text-[#172B3A]">
              Quick actions
            </h2>
            <p className="mt-1 text-sm text-[#65717A]">
              Where would you like to go?
            </p>
          </div>

          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-[#EEECE5] p-4 transition hover:border-[#D7F36B] hover:bg-[#FAFBEF]"
                >
                  <div className="rounded-xl bg-[#F6F4EE] p-3 text-[#172B3A] transition group-hover:bg-[#D7F36B]">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#172B3A]">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#899198]">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={17}
                    className="text-[#899198] transition group-hover:translate-x-1"
                  />
                </Link>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl bg-[#F6F4EE] p-4">
            <div className="flex items-center gap-2 text-[#172B3A]">
              <Plus size={17} />
              <span className="text-sm font-semibold">A little reminder</span>
            </div>
            <p className="mt-2 text-xs leading-6 text-[#65717A]">
              Every pre-loved purchase gives a quality product another chance.
              Happy sustainable shopping!
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
