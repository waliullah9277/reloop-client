import Link from "next/link";
import { Recycle, ArrowUpRight } from "lucide-react";
import { FaLinkedinIn, FaGithub, FaXTwitter } from "react-icons/fa6";

// ==========================================
// FOOTER LINKS
// ==========================================

const footerLinks = {
  Explore: [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "Categories", href: "/categories" },
  ],

  Account: [
    { name: "Sign in", href: "/login" },
    { name: "Create account", href: "/register" },
  ],

  Company: [
    { name: "About us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],
};

// ==========================================
// SOCIAL LINKS
// ==========================================

const socials = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: FaLinkedinIn,
  },
  {
    name: "GitHub",
    href: "https://github.com/",
    icon: FaGithub,
  },
  {
    name: "X",
    href: "https://x.com/",
    icon: FaXTwitter,
  },
];

// ==========================================
// FOOTER
// ==========================================

export default function Footer() {
  return (
    <footer className="bg-[#172B3A] text-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          {/* BRAND */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A]">
                <Recycle size={25} />
              </div>

              <div className="leading-tight">
                <span className="block font-heading text-2xl font-bold">
                  ReLoop
                </span>

                <span className="mt-1 block text-[9px] font-semibold tracking-[0.15em] text-white/60">
                  BUY SMART. SELL AGAIN.
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-white/60">
              Discover great pre-loved products, shop smarter, and give quality
              items a second life with ReLoop.
            </p>

            {/* SOCIAL LINKS */}
            <div className="mt-6 flex items-center gap-3">
              {socials.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-[#D7F36B] hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* FOOTER LINK GROUPS */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-5 text-sm font-bold text-white">{heading}</h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/60 transition hover:text-[#D7F36B]"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* BOTTOM */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/50">
            © 2026 ReLoop. All rights reserved.
          </p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 transition hover:text-[#D7F36B]"
          >
            Buy Smart. Sell Again.
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
