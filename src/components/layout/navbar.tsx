"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

import {
  ArrowRight,
  Menu,
  Recycle,
  Search,
  X,
  ChevronDown,
  LayoutDashboard,
  Settings,
  LogOut,
  UserRound,
} from "lucide-react";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Categories", href: "/categories" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role = user?.role?.toUpperCase() || "USER";
  const sellerStatus = user?.sellerStatus?.toUpperCase();

  const displayRole =
    role === "ADMIN" ? "ADMIN" : role === "SELLER" ? "SELLER" : "BUYER";

  const dashboardHref =
    role === "ADMIN"
      ? "/dashboard/admin"
      : role === "SELLER"
        ? sellerStatus === "APPROVED"
          ? "/dashboard/seller"
          : "/seller-status"
        : "/dashboard/buyer";

  const profileHref =
    role === "SELLER"
      ? "/dashboard/seller/settings"
      : role === "ADMIN"
        ? "/dashboard/admin"
        : "/dashboard/buyer/profile";

  const userName = user?.name || "ReLoop User";

  const initials = userName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // ==========================================
  // CLOSE MENUS
  // ==========================================

  function closeMenus() {
    setMenuOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
  }

  // ==========================================
  // SEARCH
  // ==========================================

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    router.push(`/products?search=${encodeURIComponent(query)}`);

    setSearchOpen(false);
    setMenuOpen(false);
    setSearch("");
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  async function handleLogout() {
    try {
      setIsLoggingOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Logout failed. Please try again.");
        return;
      }

      closeMenus();

      toast.success("You have been logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      toast.error("Something went wrong while logging out.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  // ==========================================
  // PROFILE DROPDOWN
  // ==========================================

  const profileDropdown = user && (
    <div className="relative">
      {/* Profile Button */}
      <button
        type="button"
        onClick={() => {
          setProfileOpen((open) => !open);
          setMenuOpen(false);
          setSearchOpen(false);
        }}
        aria-label="Open profile menu"
        aria-expanded={profileOpen}
        className="flex items-center gap-1.5 rounded-full border border-[#172B3A]/10 bg-white p-1 pr-2 transition hover:border-[#172B3A]/30 sm:gap-2 sm:p-1.5 sm:pr-3"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D7F36B] text-[10px] font-bold text-[#172B3A] sm:h-9 sm:w-9 sm:text-xs">
          {initials || "U"}
        </span>

        <span className="flex min-w-0 flex-col items-start gap-0.5">
          <span className="hidden max-w-[100px] truncate text-sm font-semibold text-[#172B3A] xl:block">
            {userName.split(" ")[0]}
          </span>

          <span className="rounded-full bg-[#D7F36B]/50 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-[#172B3A] sm:text-[9px]">
            {displayRole}
          </span>
        </span>

        <ChevronDown
          size={14}
          className={`shrink-0 text-[#64717A] transition-transform sm:size-[15px] ${
            profileOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Profile Dropdown */}
      <AnimatePresence>
        {profileOpen && (
          <>
            <button
              type="button"
              aria-label="Close profile menu"
              onClick={() => setProfileOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 top-full z-50 mt-3 w-[250px] overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-white shadow-xl sm:w-[270px]"
            >
              {/* User Information */}
              <div className="border-b border-[#172B3A]/10 bg-[#F6F4EE] p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D7F36B] text-sm font-bold text-[#172B3A]">
                    {initials || "U"}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#172B3A]">
                      {userName}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-[#D7F36B]/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#172B3A]">
                        {displayRole}
                      </span>

                      {role === "SELLER" && sellerStatus !== "APPROVED" && (
                        <span className="text-[10px] font-semibold text-amber-600">
                          {sellerStatus || "PENDING"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dropdown Links */}
              <div className="p-2">
                <Link
                  href={dashboardHref}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#172B3A] transition hover:bg-[#F6F4EE]"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <Link
                  href={profileHref}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#172B3A] transition hover:bg-[#F6F4EE]"
                >
                  <Settings size={18} />
                  Profile & Settings
                </Link>

                <div className="my-2 h-px bg-[#172B3A]/10" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#D65E4A] transition hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  // ==========================================
  // MAIN NAVBAR
  // ==========================================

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

        {/* Desktop Navigation */}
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

        {/* Desktop Search */}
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

        {/* Desktop Authentication */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-[#172B3A]/10" />
          ) : user ? (
            profileDropdown
          ) : (
            <>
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
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Tablet and Mobile Actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {!isPending && user && profileDropdown}

          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#172B3A]/10 text-[#172B3A] transition hover:bg-white"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172B3A] text-white transition hover:bg-[#294456]"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* =====================================
          TABLET AND MOBILE SEARCH
      ====================================== */}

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

      {/* =====================================
          MOBILE NAVIGATION
      ====================================== */}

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

              <div className="mt-3 border-t border-[#172B3A]/10 pt-4">
                {isPending ? (
                  <div className="h-10 animate-pulse rounded-full bg-[#172B3A]/10" />
                ) : user ? (
                  <div className="space-y-2">
                    {/* Mobile User Information */}
                    <div className="mb-2 flex items-center gap-3 rounded-xl bg-white p-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D7F36B] text-sm font-bold text-[#172B3A]">
                        {initials || "U"}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#172B3A]">
                          {userName}
                        </p>

                        <div className="mt-1 flex items-center gap-2">
                          <span className="rounded-full bg-[#D7F36B]/60 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#172B3A]">
                            {displayRole}
                          </span>

                          {role === "SELLER" && sellerStatus !== "APPROVED" && (
                            <span className="text-[10px] font-semibold text-amber-600">
                              {sellerStatus || "PENDING"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={dashboardHref}
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#172B3A] hover:bg-white"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    <Link
                      href={profileHref}
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#172B3A] hover:bg-white"
                    >
                      <UserRound size={18} />
                      Profile & Settings
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#D65E4A] hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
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
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
