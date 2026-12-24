import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import DashboardShell, {
  buyerNavItems,
} from "@/components/dashboard/dashboard-shell";

import { getAuthenticatedUser } from "@/lib/server-auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Buyer Dashboard",
  description: "Manage your orders, wishlist, reviews and profile on ReLoop.",
};

export default async function BuyerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  // Only USER role can access Buyer Dashboard.
  if (user.role !== "USER") {
    redirect("/unauthorized");
  }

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
