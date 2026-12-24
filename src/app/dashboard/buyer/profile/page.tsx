import type { Metadata } from "next";

import BuyerProfileForm from "@/components/buyer/buyer-profile-form";

export const metadata: Metadata = {
  title: "Profile & Settings",
  description: "Manage your personal ReLoop buyer account information.",
};

export default function BuyerProfilePage() {
  return <BuyerProfileForm />;
}
