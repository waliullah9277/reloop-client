import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import DashboardShell, {
  adminNavItems,
} from "@/components/dashboard/dashboard-shell";

import { getAuthenticatedUser } from "@/lib/server-auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage ReLoop users, sellers, categories, listings, orders and platform reports.",
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  // Only ADMIN role can access Admin Dashboard.
  if (user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle="Monitor and manage the ReLoop platform"
      navItems={adminNavItems}
    >
      {children}
    </DashboardShell>
  );
}
