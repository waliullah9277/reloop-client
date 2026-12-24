import Link from "next/link";
import { ArrowLeft, ArrowRight, Home, Search, Compass } from "lucide-react";

export const metadata = {
  title: "Page Not Found | ReLoop",
  description: "The page you are looking for could not be found.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#F6F4EE] px-4 py-16 sm:px-6 lg:px-8">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#D7F36B]/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-[#E47B5D]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-3xl text-center">
        {/* Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36B] text-[#172B3A] shadow-sm">
          <Compass size={32} />
        </div>

        {/* Error Code */}
        <div className="mt-7">
          <p className="font-heading text-[100px] font-bold leading-none tracking-tighter text-[#172B3A] sm:text-[150px]">
            404
          </p>

          <div className="mx-auto mt-4 h-1.5 w-20 rounded-full bg-[#E47B5D]" />
        </div>

        {/* Heading */}
        <h1 className="mt-7 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
          Looks like this page is lost.
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#64717A] sm:text-base">
          The page you are looking for does not exist, may have been moved, or
          is no longer available. Let's get you back on track.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B3A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#294456] sm:w-auto"
          >
            <Home size={17} />
            Back to Homepage
          </Link>

          <Link
            href="/products"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#172B3A]/15 bg-white px-6 py-3 text-sm font-bold text-[#172B3A] transition hover:border-[#D7F36B] hover:bg-[#D7F36B] sm:w-auto"
          >
            <Search size={17} />
            Explore Products
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Bottom Information */}
        <p className="mt-12 text-xs font-medium tracking-wide text-[#9AA3A9]">
          RELOOP · BUY SMART. SELL AGAIN.
        </p>
      </div>
    </section>
  );
}
