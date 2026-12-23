import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  sellerStatus: string;
};

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const requestHeaders = await headers();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session?.user) {
    return null;
  }

  const user = session.user as typeof session.user & {
    role?: string;
    sellerStatus?: string;
  };

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: (user.role || "USER").toUpperCase(),
    sellerStatus: (user.sellerStatus || "NOT_APPLICABLE").toUpperCase(),
  };
}

export function getUserDashboardPath(user: AuthenticatedUser): string {
  if (user.role === "ADMIN") {
    return "/dashboard/admin";
  }

  if (user.role === "SELLER") {
    return user.sellerStatus === "APPROVED"
      ? "/dashboard/seller"
      : "/seller-status";
  }

  return "/dashboard/buyer";
}
