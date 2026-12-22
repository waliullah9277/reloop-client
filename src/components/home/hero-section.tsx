"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Recycle, Sparkles, Clock3 } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative isolate min-h-[calc(100svh-76px)] w-full overflow-hidden bg-[#172B3A]">
      {/* Full Width Background Image */}
      <img
        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2400&q=90"
        alt="Curated pre-loved products at ReLoop"
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 z-10 bg-[#101820]/65" />

      {/* Left Dark Gradient */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#101820]/95 via-[#172B3A]/75 to-[#172B3A]/20" />

      {/* Bottom Gradient */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#101820]/65 via-transparent to-transparent" />

      {/* Content Container */}
      <div className="relative z-20 mx-auto flex min-h-[calc(100svh-76px)] w-full max-w-7xl items-center px-5 py-16 sm:px-8 lg:px-10">
        <div className="w-full max-w-3xl">
          {/* Small Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-md"
          >
            <Sparkles size={15} className="text-[#D7F36B]" />

            <span className="text-xs font-semibold tracking-wide text-white">
              A smarter way to shop sustainably
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Good Finds.
            <br />
            <span className="text-[#D7F36B]">Second Lives.</span>
            <br />
            Better Choices.
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-7 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8"
          >
            Discover quality pre-loved products, find amazing deals, and give
            good things another chance. Shop smarter with ReLoop and make every
            purchase more meaningful.
          </motion.p>

          {/* CTA and Feature */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center"
          >
            <Link
              href="/products"
              className="group inline-flex items-center justify-center gap-4 rounded-xl bg-[#D7F36B] px-7 py-4 text-sm font-bold text-[#172B3A] shadow-lg transition hover:bg-white"
            >
              Explore Products
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Feature */}
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#D7F36B] backdrop-blur-md">
                <Recycle size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Give Products a Second Life
                </p>

                <p className="mt-1 text-xs text-white/65">
                  Shop sustainably with ReLoop
                </p>
              </div>
            </div>
          </motion.div>

          {/* Bottom Divider and Tagline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-14 max-w-3xl border-t border-white/20 pt-6"
          >
            <div className="flex items-center gap-3">
              <div className="h-1 w-12 rounded-full bg-[#D7F36B]" />

              <span className="text-[11px] font-semibold tracking-wider text-white/70">
                BUY SMART. SELL AGAIN. MAKE AN IMPACT.
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
