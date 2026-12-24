import type { Metadata } from "next";
import Link from "next/link";

import {
  ShieldAlert,
  Home,
  ArrowLeft,
  LockKeyhole,
  ShoppingBag,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Access Denied | ReLoop",
  description: "You do not have permission to access this page on ReLoop.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UnauthorizedPage() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#F6F4EE] px-4 py-16 sm:px-6 lg:px-8">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#E47B5D]/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-[#D7F36B]/20 blur-3xl" />

      <div className="relative mx-auto w-full max-w-2xl rounded-3xl border border-[#172B3A]/10 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
        {/* Security Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E47B5D]/10 text-[#E47B5D]">
          <ShieldAlert size={34} />
        </div>

        {/* Status */}
        <div className="mt-7 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F6F4EE] px-4 py-2 text-xs font-bold tracking-wider text-[#64717A]">
            <LockKeyhole size={14} />
            ERROR 403
          </span>

          <h1 className="mt-5 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Access Denied
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#64717A]">
            Sorry, you do not have permission to access this page. Your account
            may not have the required role or access level.
          </p>
        </div>

        {/* Information */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#172B3A]/5 bg-[#F6F4EE] p-4">
          <LockKeyhole size={19} className="mt-0.5 shrink-0 text-[#172B3A]" />

          <div>
            <p className="text-sm font-bold text-[#172B3A]">Protected Area</p>

            <p className="mt-1 text-xs leading-5 text-[#64717A]">
              ReLoop uses role-based access control to protect Buyer, Seller and
              Admin features.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#172B3A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#294456]"
          >
            <Home size={17} />
            Go to Homepage
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#172B3A]/15 bg-white px-6 py-3 text-sm font-bold text-[#172B3A] transition hover:border-[#D7F36B] hover:bg-[#D7F36B]"
          >
            <ShoppingBag size={17} />
            Browse Products
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-10 text-center text-xs font-medium tracking-wide text-[#9AA3A9]">
          RELOOP · BUY SMART. SELL AGAIN.
        </p>
      </div>
    </section>
  );
}
