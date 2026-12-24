import type { Metadata } from "next";

import AdminProfileForm from "@/components/admin/admin-profile-form";

export const metadata: Metadata = {
  title: "Admin Profile & Settings",
  description: "Manage your ReLoop administrator profile.",
};

export default function AdminProfilePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <section>
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
          <span className="h-2 w-2 rounded-full bg-[#E47B5D]" />
          Administrator Account
        </div>

        <h1 className="font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
          Profile & Settings
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#65717A]">
          Manage your administrator profile information and profile photo.
        </p>
      </section>

      <AdminProfileForm />
    </div>
  );
}
