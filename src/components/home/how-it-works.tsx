"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Search,
  ClipboardCheck,
  ShoppingBag,
  UserPlus,
  PackagePlus,
  Users,
  ArrowRight,
  ShoppingCart,
  Store,
} from "lucide-react";

const buyerSteps = [
  {
    number: "01",
    icon: Search,
    title: "Discover Products",
    description:
      "Explore a wide range of quality pre-loved products at great prices.",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Check Details",
    description:
      "Review product details, condition, photos, and seller information.",
  },
  {
    number: "03",
    icon: ShoppingBag,
    title: "Place Your Order",
    description:
      "Choose your favorite item and complete your purchase with confidence.",
  },
];

const sellerSteps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Join ReLoop and set up your seller profile in just a few steps.",
  },
  {
    number: "02",
    icon: PackagePlus,
    title: "List Your Product",
    description:
      "Add product photos, descriptions, condition, and your preferred price.",
  },
  {
    number: "03",
    icon: Users,
    title: "Connect with Buyers",
    description:
      "Reach interested buyers and give your pre-loved products a new life.",
  },
];

function StepCard({
  step,
  index,
}: {
  step: (typeof buyerSteps)[number];
  index: number;
}) {
  const Icon = step.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.1 }}
      className="relative rounded-2xl border border-[#172B3A]/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="font-heading text-sm font-bold tracking-widest text-[#E47B5D]">
          STEP {step.number}
        </span>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D7F36B]/50 text-[#172B3A]">
          <Icon size={23} strokeWidth={1.8} />
        </div>
      </div>

      <h3 className="mb-3 font-heading text-xl font-bold text-[#172B3A]">
        {step.title}
      </h3>

      <p className="text-sm leading-7 text-[#172B3A]/65">{step.description}</p>
    </motion.div>
  );
}

export default function HowItWorks() {
  return (
    <section className="w-full bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto w-full max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="mb-4 inline-flex rounded-full bg-[#D7F36B]/40 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#172B3A]">
            Simple Process
          </span>

          <h2 className="font-heading text-3xl font-bold leading-tight text-[#172B3A] sm:text-4xl lg:text-5xl">
            How <span className="text-[#E47B5D]">ReLoop</span> Works
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#172B3A]/65 sm:text-base">
            Whether you want to buy something special or sell something useful,
            getting started with ReLoop is simple.
          </p>
        </motion.div>

        {/* Buyer Section */}
        <div className="mb-14">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7F36B]/50 text-[#172B3A]">
              <ShoppingCart size={21} />
            </div>

            <div>
              <h3 className="font-heading text-xl font-bold text-[#172B3A]">
                For Buyers
              </h3>
              <p className="text-xs text-[#172B3A]/55">
                Find great products in three simple steps.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {buyerSteps.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>
        </div>

        {/* Seller Section */}
        <div>
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E47B5D]/15 text-[#E47B5D]">
              <Store size={21} />
            </div>

            <div>
              <h3 className="font-heading text-xl font-bold text-[#172B3A]">
                For Sellers
              </h3>
              <p className="text-xs text-[#172B3A]/55">
                Start selling and reach more people.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sellerSteps.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 rounded-2xl bg-[#172B3A] p-7 text-center sm:flex-row sm:p-10 sm:text-left">
          <div>
            <h3 className="font-heading text-2xl font-bold text-white">
              Ready to give products a second life?
            </h3>
            <p className="mt-2 text-sm text-white/65">
              Join ReLoop and be part of smarter, sustainable shopping.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D7F36B] px-6 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-white"
          >
            Get Started
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
