"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Wallet,
  Recycle,
  ShieldCheck,
  Store,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    icon: Wallet,
    title: "Save More",
    description:
      "Discover quality pre-loved products at affordable prices and get more value for your money.",
    number: "01",
  },
  {
    icon: Recycle,
    title: "Shop Sustainably",
    description:
      "Give products a second life and be part of a smarter, more responsible shopping culture.",
    number: "02",
  },
  {
    icon: ShieldCheck,
    title: "Shop with Confidence",
    description:
      "Explore detailed product information and make more informed buying decisions.",
    number: "03",
  },
  {
    icon: Store,
    title: "Sell with Ease",
    description:
      "Turn your unused products into opportunities by connecting with people who need them.",
    number: "04",
  },
];

export default function WhyReLoop() {
  return (
    <section className="w-full bg-[#F6F4EE] py-16 sm:py-20 lg:py-24">
      {/* Common Container */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-4 inline-flex items-center gap-2"
            >
              <Sparkles size={16} className="text-[#E47B5D]" />

              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
                Why Choose ReLoop
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#172B3A] sm:text-4xl lg:text-5xl"
            >
              More Than Shopping.
              <br />
              <span className="text-[#E47B5D]">A Better Way Forward.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-5 max-w-xl text-sm leading-7 text-[#64717A] sm:text-base"
            >
              Good products deserve more than one life. ReLoop makes buying and
              selling pre-loved products a smarter experience for everyone.
            </motion.p>
          </div>

          <Link
            href="/about"
            className="group inline-flex w-fit items-center gap-2 border-b border-[#E47B5D]/40 pb-2 text-sm font-semibold text-[#172B3A] transition hover:border-[#E47B5D] hover:text-[#E47B5D]"
          >
            Discover Our Mission
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                }}
                className="group relative overflow-hidden rounded-xl border border-[#172B3A]/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#E47B5D]/40 hover:shadow-lg"
              >
                {/* Number and Icon */}
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A] transition-transform duration-300 group-hover:rotate-6">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>

                  <span className="font-heading text-sm font-bold text-[#172B3A]/20">
                    {benefit.number}
                  </span>
                </div>

                {/* Text */}
                <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#64717A]">
                  {benefit.description}
                </p>

                {/* Bottom Accent */}
                <div className="mt-7 h-0.5 w-8 rounded-full bg-[#E47B5D] transition-all duration-300 group-hover:w-16" />
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Statement */}
        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[#172B3A]/10 pt-7 sm:flex-row sm:items-center">
          <p className="text-sm font-medium text-[#64717A]">
            Every great product deserves a second chance.
          </p>

          <span className="font-heading text-sm font-bold tracking-wide text-[#E47B5D]">
            BUY SMART. SELL AGAIN.
          </span>
        </div>
      </div>
    </section>
  );
}
