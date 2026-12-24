import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import DashboardShell, {
  sellerNavItems,
} from "@/components/dashboard/dashboard-shell";

import { getAuthenticatedUser } from "@/lib/server-auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Dashboard",
  description:
    "Manage your ReLoop store, product listings, sales, earnings and reviews.",
};

export default async function SellerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  // Only SELLER role can access Seller Dashboard.
  if (user.role !== "SELLER") {
    redirect("/unauthorized");
  }

  // Pending or rejected sellers cannot access the dashboard.
  if (user.sellerStatus !== "APPROVED") {
    redirect("/seller-status");
  }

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
