"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, Recycle, Search, X } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Categories", href: "/#categories" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const router = useRouter();
  const pathname = usePathname();

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();
    if (!query) return;

    router.push(`/products?search=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setMenuOpen(false);
    setSearch("");
  }

  function closeMenus() {
    setMenuOpen(false);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#172B3A]/10 bg-[#F6F4EE]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
            <Recycle size={23} strokeWidth={2.2} />
          </div>

          <div className="leading-tight">
            <span className="block font-heading text-xl font-bold tracking-tight text-[#172B3A]">
              ReLoop
            </span>
            <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.12em] text-[#64717A]">
              BUY SMART. SELL AGAIN.
            </span>
          </div>
        </Link>

        {/* Desktop and tablet navigation */}
        <nav className="hidden items-center gap-4 md:flex lg:gap-7">
          {navLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#172B3A]"
                    : "text-[#64717A] hover:text-[#172B3A]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="hidden w-full max-w-[230px] items-center rounded-full border border-[#172B3A]/10 bg-white px-3 py-2 lg:flex"
        >
          <Search size={16} className="shrink-0 text-[#64717A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="ml-2 min-w-0 flex-1 bg-transparent text-xs text-[#172B3A] outline-none placeholder:text-[#9AA3A9]"
          />
          <button type="submit" aria-label="Search products">
            <ArrowRight size={16} className="text-[#172B3A]" />
          </button>
        </form>

        {/* Desktop authentication */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="text-sm font-semibold text-[#172B3A] transition hover:text-[#E47B5D]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#172B3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#294456]"
          >
            Get Started
          </Link>
        </div>

        {/* Tablet and mobile actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {/* Search button: stays outside hamburger */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#172B3A]/10 text-[#172B3A] transition hover:bg-white"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {/* Hamburger */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172B3A] text-white transition hover:bg-[#294456]"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Tablet/mobile search popup */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-full border-t border-[#172B3A]/10 bg-[#F6F4EE] px-4 py-4 shadow-lg md:px-6 lg:hidden"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center rounded-full border border-[#172B3A]/10 bg-white px-4 py-3"
            >
              <Search size={18} className="shrink-0 text-[#64717A]" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="What are you looking for?"
                className="ml-3 min-w-0 flex-1 bg-transparent text-sm text-[#172B3A] outline-none placeholder:text-[#9AA3A9]"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="ml-2 rounded-full bg-[#D7F36B] p-2 text-[#172B3A]"
              >
                <ArrowRight size={17} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile navigation menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#172B3A]/10 bg-[#F6F4EE] md:hidden"
          >
            <nav className="flex flex-col px-5 py-4">
              {navLinks.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href));

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={closeMenus}
                    className={`rounded-lg px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-[#D7F36B]/40 text-[#172B3A]"
                        : "text-[#64717A] hover:bg-white hover:text-[#172B3A]"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#172B3A]/10 pt-4">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="rounded-full border border-[#172B3A]/20 px-4 py-2.5 text-center text-sm font-semibold text-[#172B3A]"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="rounded-full bg-[#172B3A] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
