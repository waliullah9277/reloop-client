import type { Metadata } from "next";
import type { ReactNode } from "react";
import DashboardShell, {
  adminNavItems,
} from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage ReLoop users, sellers, categories, listings, orders and platform reports.",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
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
