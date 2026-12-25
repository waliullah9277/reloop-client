"use client";

import { useEffect, useState } from "react";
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
  ShoppingBag,
  Package,
} from "lucide-react";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiRequest } from "@/lib/api/client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Categories", href: "/categories" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

interface ProfileAvatarProps {
  image: string | null;
  initials: string;
  className: string;
}

interface ProfileImageResponse {
  success: boolean;
  data?: {
    profileImage?: string | null;
    image?: string | null;
  };
}

function ProfileAvatar({ image, initials, className }: ProfileAvatarProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [image]);

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D7F36B] font-bold text-[#172B3A] ${className}`}
    >
      {image && !imageError ? (
        <img
          src={image}
          alt="Profile"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
        />
      ) : (
        initials || "U"
      )}
    </span>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [apiProfileImage, setApiProfileImage] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role = user?.role?.toUpperCase() || "USER";

  const sellerStatus = user?.sellerStatus?.toUpperCase();

  const isApprovedSeller = role === "SELLER" && sellerStatus === "APPROVED";

  const canAccessOrders = role === "USER" || isApprovedSeller;

  const canAccessListings = isApprovedSeller;

  const myOrdersHref =
    role === "SELLER"
      ? "/dashboard/seller/purchases"
      : "/dashboard/buyer/orders";

  const myListingsHref = "/dashboard/seller/listings";

  const sessionProfileImage = user
    ? (
        user as typeof user & {
          image?: string | null;
          profileImage?: string | null;
        }
      ).image ||
      (
        user as typeof user & {
          profileImage?: string | null;
        }
      ).profileImage ||
      null
    : null;

  /*
   * BUYER and SELLER profile images are fetched directly
   * from their own profile APIs.
   *
   * ADMIN continues using the Better Auth session image.
   */

  useEffect(() => {
    if (!user) {
      setApiProfileImage(null);
      return;
    }

    if (role !== "USER" && role !== "SELLER") {
      setApiProfileImage(null);
      return;
    }

    let isActive = true;

    const endpoint =
      role === "SELLER"
        ? API_ENDPOINTS.SELLER.PROFILE
        : API_ENDPOINTS.BUYER.PROFILE;

    async function loadProfileImage() {
      try {
        const response = await apiRequest<ProfileImageResponse>(endpoint, {
          method: "GET",
        });

        if (!isActive) return;

        const image =
          response.data?.profileImage || response.data?.image || null;

        setApiProfileImage(image);
      } catch (error) {
        console.error("Navbar profile image fetch failed:", error);

        if (isActive) {
          setApiProfileImage(null);
        }
      }
    }

    void loadProfileImage();

    return () => {
      isActive = false;
    };
  }, [user?.id, role, pathname]);

  const profileImage =
    role === "USER" || role === "SELLER"
      ? apiProfileImage || sessionProfileImage
      : sessionProfileImage;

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
        ? "/dashboard/admin/profile"
        : "/dashboard/buyer/profile";

  const userName = user?.name || "ReLoop User";

  const initials =
    userName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  // ==========================================
  // CLOSE ALL MENUS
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
    if (isLoggingOut) return;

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
  // ACTIVE ROUTE
  // ==========================================

  function isActiveRoute(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // ==========================================
  // SHARED PROFILE DROPDOWN
  // DESKTOP AND TABLET KEEP ORIGINAL DESIGN
  // ==========================================

  const profileDropdown = user && (
    <div className="relative">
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
        <ProfileAvatar
          image={profileImage}
          initials={initials}
          className="h-8 w-8 text-[10px] sm:h-9 sm:w-9 sm:text-xs"
        />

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
              initial={{
                opacity: 0,
                y: 8,
                scale: 0.97,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 8,
                scale: 0.97,
              }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 top-full z-50 mt-3 w-[260px] overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-white shadow-xl sm:w-[280px]"
            >
              {/* Profile Header */}

              <div className="border-b border-[#172B3A]/10 bg-[#F6F4EE] p-4">
                <div className="flex items-center gap-3">
                  <ProfileAvatar
                    image={profileImage}
                    initials={initials}
                    className="h-11 w-11 text-sm"
                  />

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

              {/* Account Links */}

              <div className="p-2">
                <Link
                  href={dashboardHref}
                  onClick={closeMenus}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActiveRoute(dashboardHref)
                      ? "bg-[#D7F36B]/30 text-[#172B3A]"
                      : "text-[#172B3A] hover:bg-[#F6F4EE]"
                  }`}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                {canAccessListings && (
                  <Link
                    href={myListingsHref}
                    onClick={closeMenus}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActiveRoute(myListingsHref)
                        ? "bg-[#D7F36B]/30 text-[#172B3A]"
                        : "text-[#172B3A] hover:bg-[#F6F4EE]"
                    }`}
                  >
                    <Package size={18} />
                    My Listings
                  </Link>
                )}

                {canAccessOrders && (
                  <Link
                    href={myOrdersHref}
                    onClick={closeMenus}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActiveRoute(myOrdersHref)
                        ? "bg-[#D7F36B]/30 text-[#172B3A]"
                        : "text-[#172B3A] hover:bg-[#F6F4EE]"
                    }`}
                  >
                    <ShoppingBag size={18} />
                    My Orders
                  </Link>
                )}

                <Link
                  href={profileHref}
                  onClick={closeMenus}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActiveRoute(profileHref)
                      ? "bg-[#D7F36B]/30 text-[#172B3A]"
                      : "text-[#172B3A] hover:bg-[#F6F4EE]"
                  }`}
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
  // NAVBAR UI
  // ==========================================

  return (
    <header className="sticky top-0 z-50 border-b border-[#172B3A]/10 bg-[#F6F4EE]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* LOGO */}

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

        {/* DESKTOP NAVIGATION */}

        <nav className="hidden items-center gap-4 md:flex lg:gap-7">
          {navLinks.map((link) => {
            const active = isActiveRoute(link.href);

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

        {/* DESKTOP SEARCH */}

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

        {/* DESKTOP AUTHENTICATION - UNCHANGED */}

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

        {/* TABLET & MOBILE ACTIONS */}

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {/* TABLET PROFILE:
              Visible at md (768px) and above.
              Hidden on mobile. */}

          {!isPending && user && (
            <div className="hidden md:block">{profileDropdown}</div>
          )}

          {/* SEARCH BUTTON */}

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

          {/* HAMBURGER BUTTON */}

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

      {/* TABLET & MOBILE SEARCH */}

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

      {/* MOBILE HAMBURGER MENU */}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#172B3A]/10 bg-[#F6F4EE] md:hidden"
          >
            <nav className="flex max-h-[calc(100dvh-76px)] flex-col overflow-y-auto px-5 py-4">
              {/* PUBLIC NAVIGATION */}

              {navLinks.map((link) => {
                const active = isActiveRoute(link.href);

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

              {/* MOBILE ACCOUNT MENU */}

              <div className="mt-3 border-t border-[#172B3A]/10 pt-4">
                {isPending ? (
                  <div className="h-12 animate-pulse rounded-xl bg-[#172B3A]/10" />
                ) : user ? (
                  <div className="space-y-2">
                    {/* PROFILE CARD */}

                    <Link
                      href={profileHref}
                      onClick={closeMenus}
                      className="mb-2 flex items-center gap-3 rounded-xl border border-[#172B3A]/5 bg-white p-3 transition hover:border-[#D7F36B] hover:bg-[#FCFDF7]"
                    >
                      <ProfileAvatar
                        image={profileImage}
                        initials={initials}
                        className="h-11 w-11 text-sm"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#172B3A]">
                          {userName}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#D7F36B]/60 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#172B3A]">
                            {displayRole}
                          </span>

                          {role === "SELLER" && sellerStatus !== "APPROVED" && (
                            <span className="text-[10px] font-semibold text-amber-600">
                              {sellerStatus || "PENDING"}
                            </span>
                          )}
                        </div>

                        <span className="mt-1 block text-[10px] font-medium text-[#849098]">
                          View profile & settings
                        </span>
                      </div>

                      <ArrowRight
                        size={16}
                        className="shrink-0 text-[#849098]"
                      />
                    </Link>

                    {/* DASHBOARD */}

                    <Link
                      href={dashboardHref}
                      onClick={closeMenus}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                        isActiveRoute(dashboardHref)
                          ? "bg-[#D7F36B]/30 text-[#172B3A]"
                          : "text-[#172B3A] hover:bg-white"
                      }`}
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    {/* MY LISTINGS */}

                    {canAccessListings && (
                      <Link
                        href={myListingsHref}
                        onClick={closeMenus}
                        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                          isActiveRoute(myListingsHref)
                            ? "bg-[#D7F36B]/30 text-[#172B3A]"
                            : "text-[#172B3A] hover:bg-white"
                        }`}
                      >
                        <Package size={18} />
                        My Listings
                      </Link>
                    )}

                    {/* MY ORDERS */}

                    {canAccessOrders && (
                      <Link
                        href={myOrdersHref}
                        onClick={closeMenus}
                        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                          isActiveRoute(myOrdersHref)
                            ? "bg-[#D7F36B]/30 text-[#172B3A]"
                            : "text-[#172B3A] hover:bg-white"
                        }`}
                      >
                        <ShoppingBag size={18} />
                        My Orders
                      </Link>
                    )}

                    {/* PROFILE SETTINGS */}

                    <Link
                      href={profileHref}
                      onClick={closeMenus}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                        isActiveRoute(profileHref)
                          ? "bg-[#D7F36B]/30 text-[#172B3A]"
                          : "text-[#172B3A] hover:bg-white"
                      }`}
                    >
                      <UserRound size={18} />
                      Profile & Settings
                    </Link>

                    {/* LOGOUT */}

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
