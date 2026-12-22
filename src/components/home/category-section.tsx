"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Shapes, ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Electronics",
    description: "Devices & gadgets",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=electronics",
  },
  {
    name: "Fashion",
    description: "Style & clothing",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=fashion",
  },
  {
    name: "Home & Living",
    description: "Furniture & decor",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=home-living",
  },
  {
    name: "Books",
    description: "Read & discover",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=books",
  },
  {
    name: "Sports",
    description: "Sports & fitness",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=sports",
  },
  {
    name: "Accessories",
    description: "Everyday essentials",
    image:
      "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=500&q=80",
    href: "/products?category=accessories",
  },
];

export default function CategorySection() {
  return (
    <section
      id="categories"
      className="w-full scroll-mt-[76px] bg-[#F6F4EE] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Common Container */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="mb-3 flex items-center gap-2"
            >
              <Shapes size={16} className="text-[#E47B5D]" />

              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E47B5D]">
                Explore Collections
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="font-heading text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl lg:text-4xl"
            >
              Explore by <span className="text-[#E47B5D]">Category.</span>
            </motion.h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-[#64717A]">
              Find something special from our curated collections.
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold text-[#172B3A] transition hover:text-[#E47B5D]"
          >
            View All
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>
        </div>

        {/* Six Category Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-4">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
              }}
            >
              <Link
                href={category.href}
                className="group block overflow-hidden rounded-xl border border-[#172B3A]/5 bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D7F36B] hover:shadow-lg sm:p-3"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden rounded-lg bg-[#EAE8E0]">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />

                  <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#172B3A] opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
                    <ArrowRight size={14} />
                  </div>
                </div>

                {/* Category Information */}
                <div className="px-1 pb-1 pt-3">
                  <h3 className="truncate font-heading text-sm font-bold text-[#172B3A] sm:text-[15px]">
                    {category.name}
                  </h3>

                  <p className="mt-1 truncate text-[10px] text-[#849098] sm:text-[11px]">
                    {category.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
