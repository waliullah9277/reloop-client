"use client";

import { Building2, ShieldCheck } from "lucide-react";

import SellerProfileForm from "@/components/seller/seller-profile-form";

export default function SellerSettingsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <section>
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
          <Building2 size={15} />
          Seller Account
        </div>

        <h1 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
          Profile Management
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#65717A]">
          Manage your profile image, personal information, business details and
          verification document.
        </p>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-[#DCE8B7] bg-[#F3F8E8] p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#60751D]" />

        <p className="text-xs leading-5 text-[#526326]">
          Your National ID document is private and can only be accessed by
          authorized ReLoop administrators.
        </p>
      </div>

      <SellerProfileForm />
    </div>
  );
}
