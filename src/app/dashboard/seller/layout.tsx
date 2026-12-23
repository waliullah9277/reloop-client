import type { Metadata } from "next";
import type { ReactNode } from "react";
import DashboardShell, {
  sellerNavItems,
} from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Seller Dashboard",
  description:
    "Manage your ReLoop store, product listings, sales, earnings and reviews.",
};

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      title="Seller Dashboard"
      subtitle="Manage your store and sales"
      navItems={sellerNavItems}
    >
      {children}
    </DashboardShell>
  );
}
