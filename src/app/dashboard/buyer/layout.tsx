import type { Metadata } from "next";
import type { ReactNode } from "react";
import DashboardShell, {
  buyerNavItems,
} from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Buyer Dashboard",
  description: "Manage your orders, wishlist, reviews and profile on ReLoop.",
};

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      title="Buyer Dashboard"
      subtitle="Manage your shopping activities"
      navItems={buyerNavItems}
    >
      {children}
    </DashboardShell>
  );
}
