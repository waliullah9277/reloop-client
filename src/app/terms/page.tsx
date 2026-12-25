import type { Metadata } from "next";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  UserRound,
  Store,
  ShoppingBag,
  CreditCard,
  Star,
  AlertCircle,
  FileText,
  Recycle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the Terms and Conditions for using the ReLoop community buy and sell marketplace.",
};

// ==========================================
// TERMS DATA
// ==========================================

const termsSections = [
  {
    number: "01",
    title: "Acceptance of Terms",
    icon: FileText,
    paragraphs: [
      "By accessing or using ReLoop, you agree to follow these Terms and Conditions and all applicable laws.",
      "If you do not agree with these terms, please do not use the marketplace.",
    ],
  },
  {
    number: "02",
    title: "User Accounts",
    icon: UserRound,
    paragraphs: [
      "Users must provide accurate registration information and maintain the security of their account credentials.",
      "Each account holder is responsible for activities performed through their account. Users must not impersonate another person or create accounts using misleading information.",
    ],
  },
  {
    number: "03",
    title: "Seller Verification",
    icon: ShieldCheck,
    paragraphs: [
      "Users who select the Seller account type must complete the seller verification process.",
      "Seller privileges remain restricted until an administrator reviews and approves the seller application.",
      "ReLoop may reject or suspend seller access when submitted information is incomplete, inaccurate or violates platform requirements.",
    ],
  },
  {
    number: "04",
    title: "Product Listings",
    icon: Store,
    paragraphs: [
      "Sellers are responsible for providing accurate product titles, descriptions, images, prices, conditions and locations.",
      "Submitted listings may require administrator approval before appearing publicly.",
      "Sellers must not publish misleading, prohibited or inappropriate products. Product availability and price information must remain accurate.",
    ],
  },
  {
    number: "05",
    title: "Purchases and Orders",
    icon: ShoppingBag,
    paragraphs: [
      "Buyers should review the listing description, images, condition, price and seller information before purchasing.",
      "A successfully created order is subject to the order status and payment status shown on ReLoop.",
      "Sellers are responsible for fulfilling their order obligations and updating shipping or delivery status accurately.",
    ],
  },
  {
    number: "06",
    title: "Payments and Refunds",
    icon: CreditCard,
    paragraphs: [
      "Payments are processed through the payment gateway configured for ReLoop.",
      "Payment confirmation is determined through server-side verification of the payment gateway response.",
      "Refunds and payment status changes are subject to the relevant order status, administrator actions and applicable payment gateway procedures.",
      "Users must not manipulate payment requests, transaction information or order amounts.",
    ],
  },
  {
    number: "07",
    title: "Reviews and Community Conduct",
    icon: Star,
    paragraphs: [
      "Eligible buyers may submit reviews after completing an order according to the platform's review rules.",
      "Reviews should be honest, relevant and based on genuine purchase experiences.",
      "Fraudulent, abusive, misleading or inappropriate content may be removed by administrators.",
    ],
  },
  {
    number: "08",
    title: "Prohibited Activities",
    icon: AlertCircle,
    paragraphs: [
      "Users must not attempt unauthorized access, misuse platform APIs, manipulate prices, bypass verification or interfere with other users' accounts.",
      "Fraudulent transactions, fake listings, misleading product information and abusive activities are prohibited.",
      "ReLoop may restrict or suspend accounts involved in violations.",
    ],
  },
  {
    number: "09",
    title: "Platform Moderation",
    icon: ShieldCheck,
    paragraphs: [
      "ReLoop administrators may review users, seller applications, listings, reviews and transactions to maintain marketplace integrity.",
      "Administrators may reject or remove listings, restrict accounts and review reports according to platform rules.",
    ],
  },
  {
    number: "10",
    title: "Changes to These Terms",
    icon: FileText,
    paragraphs: [
      "These Terms and Conditions may be updated as ReLoop's platform features and policies evolve.",
      "Users should review this page periodically to remain informed about applicable terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F6F4EE]">
      {/* =====================================
          HERO
      ===================================== */}

      <section className="relative overflow-hidden bg-[#172B3A] px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-32 right-32 h-72 w-72 rounded-full bg-[#D7F36B]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-[#D7F36B]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D7F36B]/15 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#D7F36B]">
                <ShieldCheck size={15} />
                Platform Guidelines
              </span>

              <h1 className="mt-6 font-heading text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                Terms &<span className="text-[#D7F36B]"> Conditions.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-sm leading-8 text-white/65 sm:text-base">
                A few clear guidelines help keep buying and selling safe,
                transparent and fair for everyone in the ReLoop community.
              </p>
            </div>

            <div className="hidden shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-8 md:flex">
              <FileText size={70} strokeWidth={1} className="text-[#D7F36B]" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          INTRO
      ===================================== */}

      <section className="px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B]/50 text-[#172B3A]">
                <Recycle size={25} />
              </div>

              <div>
                <h2 className="font-heading text-xl font-bold text-[#172B3A]">
                  Welcome to ReLoop
                </h2>

                <p className="mt-3 text-sm leading-8 text-[#172B3A]/65">
                  ReLoop is a community marketplace where people can discover,
                  buy and sell pre-owned products. These terms explain the
                  responsibilities of buyers, sellers and platform users when
                  using our services.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          TERMS CONTENT
      ===================================== */}

      <section className="px-4 py-10 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[260px_1fr]">
          {/* TABLE OF CONTENTS */}

          <aside className="h-fit rounded-2xl border border-[#172B3A]/10 bg-white p-5 lg:sticky lg:top-28">
            <h2 className="mb-5 font-heading text-sm font-bold text-[#172B3A]">
              On this page
            </h2>

            <nav className="space-y-1">
              {termsSections.map((section) => (
                <a
                  key={section.number}
                  href={`#terms-${section.number}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#64717A] transition hover:bg-[#D7F36B]/25 hover:text-[#172B3A]"
                >
                  <span className="font-bold text-[#E47B5D]">
                    {section.number}
                  </span>

                  {section.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* TERMS SECTIONS */}

          <div className="space-y-5">
            {termsSections.map((section) => {
              const Icon = section.icon;

              return (
                <article
                  key={section.number}
                  id={`terms-${section.number}`}
                  className="scroll-mt-28 rounded-2xl border border-[#172B3A]/10 bg-white p-6 transition hover:border-[#172B3A]/20 hover:shadow-sm sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#172B3A]">
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 text-[10px] font-bold tracking-[0.15em] text-[#E47B5D]">
                        SECTION {section.number}
                      </div>

                      <h2 className="font-heading text-xl font-bold text-[#172B3A] sm:text-2xl">
                        {section.title}
                      </h2>

                      <div className="mt-4 space-y-3">
                        {section.paragraphs.map((paragraph, index) => (
                          <p
                            key={index}
                            className="text-sm leading-8 text-[#172B3A]/65"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* =================================
                CONTACT SUPPORT
            ================================= */}

            <div className="rounded-2xl bg-[#172B3A] p-7 text-white sm:p-9">
              <h2 className="font-heading text-2xl font-bold">
                Have questions about our terms?
              </h2>

              <p className="mt-3 text-sm leading-7 text-white/60">
                Contact our team if you need help understanding the rules or
                using the ReLoop marketplace.
              </p>

              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D7F36B] px-6 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-white"
              >
                Contact Us
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
