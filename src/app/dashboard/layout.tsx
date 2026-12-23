import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/server-auth";

// Dashboard needs request-time authentication.
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | ReLoop Dashboard",
  },
  description: "Manage your ReLoop marketplace account and activities.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}
