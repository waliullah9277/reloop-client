"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  ArrowUpRight,
  Mail,
  Send,
  MapPin,
  Recycle,
  Sparkles,
} from "lucide-react";

import { FaLinkedinIn, FaGithub, FaXTwitter } from "react-icons/fa6";

import { toast } from "sonner";

/* -------------------------------------------------------
   COPYRIGHT YEAR
------------------------------------------------------- */

const COPYRIGHT_YEAR = 2026;

/* -------------------------------------------------------
   FOOTER NAVIGATION
------------------------------------------------------- */

const footerLinks = {
  Explore: [
    { name: "Home", href: "/" },
    { name: "Browse Products", href: "/products" },
    { name: "Categories", href: "/categories" },
  ],

  Company: [
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
  ],

  Legal: [{ name: "Terms & Conditions", href: "/terms" }],
};

/* -------------------------------------------------------
   SOCIAL LINKS
------------------------------------------------------- */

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

/* -------------------------------------------------------
   FOOTER
------------------------------------------------------- */

export default function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState("");

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const email = newsletterEmail.trim();

    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    // Newsletter is UI-only according to the assignment.
    toast.info("Newsletter subscriptions will be available soon.");
  }

  return (
    <footer className="relative overflow-hidden bg-[#172B3A] text-white">
      {/* ==============================================
          DECORATIVE BACKGROUND
      ============================================== */}

      <div className="pointer-events-none absolute -right-32 top-32 h-[360px] w-[360px] rounded-full bg-[#D7F36B]/[0.035] blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[400px] w-[400px] rounded-full bg-[#D7F36B]/[0.04] blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ============================================
            NEWSLETTER SECTION
        ============================================ */}

        <section className="relative border-b border-white/10 py-10 sm:py-12">
          <div className="relative overflow-hidden rounded-[24px] bg-[#D7F36B] p-5 text-[#172B3A] shadow-[0_18px_55px_rgba(0,0,0,0.12)] sm:p-7 lg:p-8">
            <div className="pointer-events-none absolute -right-12 -top-24 h-56 w-56 rounded-full border-[25px] border-[#172B3A]/[0.045]" />

            <div className="pointer-events-none absolute -bottom-24 right-40 h-40 w-40 rounded-full border-[20px] border-[#172B3A]/[0.035]" />

            <div className="relative flex flex-col items-center justify-between gap-6 lg:flex-row lg:gap-10">
              {/* Newsletter Information */}

              <div className="flex w-full items-center gap-4 lg:flex-1">
                <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#172B3A] text-[#D7F36B] sm:flex">
                  <Mail size={25} />
                </div>

                <div className="min-w-0">
                  <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#172B3A]/65">
                    <Sparkles size={12} />
                    Stay in the loop
                  </div>

                  <h3 className="font-heading text-xl font-extrabold tracking-tight sm:text-2xl lg:text-[26px]">
                    Good finds. Straight to your inbox.
                  </h3>

                  <p className="mt-1.5 max-w-lg text-xs leading-6 text-[#172B3A]/65 sm:text-sm">
                    Get updates about new discoveries, smarter shopping and
                    everything happening in ReLoop.
                  </p>
                </div>
              </div>

              {/* Newsletter Form */}

              <form
                onSubmit={handleNewsletterSubmit}
                className="w-full lg:max-w-[440px] lg:shrink-0"
              >
                <label
                  htmlFor="newsletter-email"
                  className="mb-2 block text-[11px] font-bold text-[#172B3A]/70"
                >
                  Your email address
                </label>

                <div className="flex items-center gap-2 rounded-2xl border border-[#172B3A]/10 bg-white p-1.5 shadow-sm transition focus-within:border-[#172B3A]/40 focus-within:ring-2 focus-within:ring-[#172B3A]/10">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center text-[#172B3A]/40">
                    <Mail size={17} />
                  </div>

                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(event) => setNewsletterEmail(event.target.value)}
                    placeholder="Enter your email"
                    className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#172B3A] outline-none placeholder:text-[#9AA3A9] sm:text-sm"
                  />

                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-4 text-xs font-bold text-white transition hover:bg-[#294456] sm:px-5"
                  >
                    <span>Subscribe</span>
                    <Send size={14} />
                  </button>
                </div>

                <p className="mt-2 text-[10px] font-medium text-[#172B3A]/55">
                  No spam. Just useful marketplace updates.
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* ============================================
            MAIN FOOTER CONTENT
        ============================================ */}

        <div className="grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr] lg:gap-12 lg:py-16">
          {/* BRAND SECTION */}

          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D7F36B] text-[#172B3A] transition-transform hover:rotate-6">
                <Recycle size={27} strokeWidth={2.2} />
              </div>

              <div className="leading-tight">
                <span className="block font-heading text-2xl font-extrabold tracking-tight text-white">
                  ReLoop
                  <span className="text-[#D7F36B]">.</span>
                </span>

                <span className="mt-1 block text-[9px] font-bold tracking-[0.17em] text-white/45">
                  BUY SMART. SELL AGAIN.
                </span>
              </div>
            </Link>

            <p className="mt-6 text-sm leading-7 text-white/55">
              A smarter way to buy and sell pre-loved products. Discover great
              finds, create new opportunities and give quality items another
              life.
            </p>

            {/* LOCATION */}

            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-white/55">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-[#D7F36B]">
                <MapPin size={15} />
              </span>
              Bangladesh
            </div>

            {/* SOCIAL LINKS */}

            <div className="mt-6 flex items-center gap-2.5">
              {socials.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/65 transition-all duration-300 hover:-translate-y-1 hover:border-[#D7F36B]/60 hover:bg-[#D7F36B] hover:text-[#172B3A]"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* NAVIGATION GROUPS */}

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-6 font-heading text-sm font-bold text-white">
                {heading}
              </h3>

              <div className="mb-5 h-0.5 w-8 rounded-full bg-[#D7F36B]" />

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-sm text-white/55 transition-colors hover:text-[#D7F36B]"
                    >
                      <span>{link.name}</span>

                      <ArrowUpRight
                        size={12}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ============================================
            BOTTOM FOOTER
        ============================================ */}

        <div className="border-t border-white/10 py-6">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <p className="text-xs leading-6 text-white/40">
              © {COPYRIGHT_YEAR} ReLoop. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link
                href="/terms"
                className="text-xs font-medium text-white/45 transition hover:text-[#D7F36B]"
              >
                Terms & Conditions
              </Link>

              <Link
                href="/contact"
                className="text-xs font-medium text-white/45 transition hover:text-[#D7F36B]"
              >
                Contact Us
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D7F36B] transition hover:text-white"
              >
                Back to Top
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
