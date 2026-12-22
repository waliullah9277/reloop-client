"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Recycle,
  Heart,
  ShieldCheck,
  Leaf,
  Target,
  Eye,
  Users,
} from "lucide-react";

const values = [
  {
    icon: Recycle,
    title: "Give Products a Second Life",
    description:
      "We encourage people to reuse quality products and reduce unnecessary waste.",
  },
  {
    icon: ShieldCheck,
    title: "Shop with Confidence",
    description:
      "We aim to create a trusted marketplace where buyers and sellers connect easily.",
  },
  {
    icon: Heart,
    title: "Value Every Product",
    description:
      "Every pre-loved item has value. We help good products find their next owner.",
  },
  {
    icon: Leaf,
    title: "Choose Sustainability",
    description:
      "Small shopping decisions can make a positive difference for our environment.",
  },
];

export default function AboutPage() {
  return (
    <main className="w-full overflow-hidden bg-[#F6F4EE]">
      {/* Hero */}
      <section className="relative bg-[#172B3A] px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="mb-6 inline-flex rounded-full bg-[#D7F36B]/15 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#D7F36B]">
              About ReLoop
            </span>

            <h1 className="font-heading text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Good Finds.
              <br />
              <span className="text-[#D7F36B]">Second Lives.</span>
              <br />
              Better Choices.
            </h1>

            <p className="mt-7 max-w-2xl text-sm leading-8 text-white/65 sm:text-base">
              ReLoop is a modern marketplace built to make buying and selling
              pre-loved products simple, accessible, and meaningful. We believe
              great products deserve more than just one life.
            </p>

            <Link
              href="/products"
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#D7F36B] px-7 py-3.5 text-sm font-bold text-[#172B3A] transition hover:bg-white"
            >
              Explore Products
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10 sm:h-96 sm:w-96" />
        <div className="pointer-events-none absolute -bottom-36 right-20 h-72 w-72 rounded-full border border-[#D7F36B]/20" />
      </section>

      {/* Introduction */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-[#E47B5D]">
              Who We Are
            </span>

            <h2 className="mt-4 font-heading text-3xl font-bold leading-tight text-[#172B3A] sm:text-4xl">
              Making Second-Hand Shopping
              <span className="text-[#E47B5D]"> Better for Everyone.</span>
            </h2>

            <p className="mt-6 text-sm leading-8 text-[#172B3A]/65">
              ReLoop brings buyers and sellers together in one convenient online
              marketplace. From electronics and fashion to books and everyday
              essentials, users can discover useful products and connect with
              people who want to give those products a new home.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#172B3A]/65">
              Our goal is to make the experience straightforward, affordable,
              and more sustainable through smarter shopping choices.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-3xl bg-[#D7F36B] p-8 sm:min-h-[400px]">
              <div className="relative flex flex-col items-center text-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-[#172B3A] text-[#D7F36B] shadow-xl">
                  <Recycle size={64} strokeWidth={1.5} />
                </div>

                <h3 className="mt-8 font-heading text-3xl font-bold text-[#172B3A]">
                  ReLoop
                </h3>

                <p className="mt-3 text-sm font-semibold tracking-widest text-[#172B3A]/65">
                  BUY SMART. SELL AGAIN.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-3 rounded-2xl bg-white px-5 py-4 shadow-lg sm:-right-5">
              <p className="font-heading text-lg font-bold text-[#172B3A]">
                A Better Way
              </p>
              <p className="text-xs text-[#172B3A]/60">To shop and sell.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-[#172B3A] p-8 text-white sm:p-10"
          >
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D7F36B] text-[#172B3A]">
              <Target size={27} />
            </div>

            <h2 className="font-heading text-2xl font-bold">Our Mission</h2>

            <p className="mt-5 text-sm leading-8 text-white/65">
              To create an accessible and trusted marketplace where people can
              buy and sell pre-loved products, save money, and contribute to a
              more sustainable shopping culture.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl bg-[#F6F4EE] p-8 sm:p-10"
          >
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E47B5D] text-white">
              <Eye size={27} />
            </div>

            <h2 className="font-heading text-2xl font-bold text-[#172B3A]">
              Our Vision
            </h2>

            <p className="mt-5 text-sm leading-8 text-[#172B3A]/65">
              To become a trusted destination for smarter shopping, where
              quality products continue to create value through reuse and
              responsible consumption.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E47B5D]">
              What We Believe
            </span>

            <h2 className="mt-4 font-heading text-3xl font-bold text-[#172B3A] sm:text-4xl">
              The Values Behind ReLoop
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#172B3A]/60">
              We want to make every shopping and selling experience more
              meaningful.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-2xl border border-[#172B3A]/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D7F36B]/50 text-[#172B3A]">
                    <Icon size={23} />
                  </div>

                  <h3 className="font-heading text-lg font-bold text-[#172B3A]">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#172B3A]/60">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#E47B5D] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-heading text-3xl font-bold text-white">
              Be Part of the ReLoop Community
            </h2>
            <p className="mt-3 text-sm text-white/80">
              Discover great finds and give quality products a second life.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#172B3A] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#294456]"
          >
            Join ReLoop
            <Users size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
