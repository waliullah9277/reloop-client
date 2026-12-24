"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

import {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  type WishlistListing,
} from "@/services/wishlist.service";

interface WishlistContextType {
  wishlistItems: WishlistListing[];
  wishlistIds: Set<string>;
  isLoading: boolean;
  error: string;
  isAuthenticated: boolean;
  isWishlisted: (listingId: string) => boolean;
  isPending: (listingId: string) => boolean;
  toggleWishlist: (listingId: string) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

/* -------------------------------------------------------
   ROUTE SYNC

   usePathname is isolated inside Suspense so that
   Next.js static prerendering does not fail.
------------------------------------------------------- */

function WishlistRouteSync() {
  const pathname = usePathname();
  const { refreshWishlist } = useWishlist();

  useEffect(() => {
    void refreshWishlist();
  }, [pathname, refreshWishlist]);

  return null;
}

/* -------------------------------------------------------
   WISHLIST PROVIDER
------------------------------------------------------- */

export function WishlistProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [wishlistItems, setWishlistItems] = useState<WishlistListing[]>([]);

  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");

  /* -------------------------------------------------------
     REFRESH WISHLIST
  ------------------------------------------------------- */

  const refreshWishlist = useCallback(async () => {
    try {
      setIsLoading(true);

      const { data: session, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !session?.user) {
        setIsAuthenticated(false);
        setWishlistItems([]);
        setWishlistIds(new Set());
        setError("");

        return;
      }

      setIsAuthenticated(true);

      const result = await getMyWishlist();

      setWishlistItems(result.wishlist || []);

      setWishlistIds(new Set((result.wishlist || []).map((item) => item.id)));

      setError("");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load your wishlist.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* -------------------------------------------------------
     CHECK WISHLIST STATUS
  ------------------------------------------------------- */

  const isWishlisted = useCallback(
    (listingId: string) => {
      return wishlistIds.has(listingId);
    },
    [wishlistIds],
  );

  /* -------------------------------------------------------
     CHECK PENDING STATUS
  ------------------------------------------------------- */

  const isPending = useCallback(
    (listingId: string) => {
      return pendingIds.has(listingId);
    },
    [pendingIds],
  );

  /* -------------------------------------------------------
     TOGGLE WISHLIST
  ------------------------------------------------------- */

  const toggleWishlist = useCallback(
    async (listingId: string): Promise<boolean> => {
      if (pendingIds.has(listingId)) {
        return false;
      }

      setPendingIds((previous) => {
        const next = new Set(previous);
        next.add(listingId);
        return next;
      });

      try {
        // Verify the current authentication session.
        const { data: session, error: sessionError } =
          await authClient.getSession();

        if (sessionError || !session?.user) {
          setIsAuthenticated(false);

          const callbackUrl =
            typeof window !== "undefined"
              ? window.location.pathname
              : "/products";

          router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);

          return false;
        }

        setIsAuthenticated(true);

        // Fetch the latest wishlist before toggling.
        const currentWishlist = await getMyWishlist();

        const currentItems = currentWishlist.wishlist || [];

        setWishlistItems(currentItems);

        const currentIds = new Set(currentItems.map((item) => item.id));

        setWishlistIds(currentIds);

        if (currentIds.has(listingId)) {
          await removeFromWishlist(listingId);

          toast.success("Product removed from your wishlist.");
        } else {
          await addToWishlist(listingId);

          toast.success("Product added to your wishlist.");
        }

        // Refresh the latest database data.
        await refreshWishlist();

        return true;
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Unable to update your wishlist.",
        );

        return false;
      } finally {
        setPendingIds((previous) => {
          const next = new Set(previous);
          next.delete(listingId);
          return next;
        });
      }
    },
    [pendingIds, refreshWishlist, router],
  );

  /* -------------------------------------------------------
     CONTEXT VALUE
  ------------------------------------------------------- */

  const value = useMemo(
    () => ({
      wishlistItems,
      wishlistIds,
      isLoading,
      error,
      isAuthenticated,
      isWishlisted,
      isPending,
      toggleWishlist,
      refreshWishlist,
    }),
    [
      wishlistItems,
      wishlistIds,
      isLoading,
      error,
      isAuthenticated,
      isWishlisted,
      isPending,
      toggleWishlist,
      refreshWishlist,
    ],
  );

  /* -------------------------------------------------------
     PROVIDER
  ------------------------------------------------------- */

  return (
    <WishlistContext.Provider value={value}>
      <Suspense fallback={null}>
        <WishlistRouteSync />
      </Suspense>

      {children}
    </WishlistContext.Provider>
  );
}

/* -------------------------------------------------------
   CUSTOM HOOK
------------------------------------------------------- */

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
