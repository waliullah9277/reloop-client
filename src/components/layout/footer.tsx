import Link from "next/link";
import { ArrowUpRight, Recycle } from "lucide-react";

const footerLinks = {
  Marketplace: [
    { label: "Browse Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "Start Selling", href: "/register" },
  ],
  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
    { label: "My Profile", href: "/profile" },
  ],
  Explore: [
    { label: "About ReLoop", href: "/about" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Why ReLoop", href: "/#why-reloop" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[#172B3A] text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A]">
                <Recycle size={23} />
              </div>
              <span className="font-heading text-2xl font-bold">ReLoop</span>
            </Link>

            <p className="mt-5 text-sm leading-7 text-white/60">
              Good finds deserve a second life. Discover pre-loved products,
              shop smarter, and make every purchase count.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#D7F36B]">
              <span className="h-2 w-2 rounded-full bg-[#D7F36B]" />
              Buy Smart. Sell Again.
            </div>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-5 text-sm font-bold">{heading}</h3>
              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/55 transition hover:text-[#D7F36B]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-4 pt-7 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© 2026 ReLoop. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Give good things a second life.
            <ArrowUpRight size={14} className="text-[#D7F36B]" />
          </p>
        </div>
      </div>
    </footer>
  );
}
