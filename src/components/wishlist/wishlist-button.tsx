"use client";

import { Heart, LoaderCircle } from "lucide-react";

import { useWishlist } from "./wishlist-provider";

interface WishlistButtonProps {
  listingId: string;
  disabled?: boolean;
}

export default function WishlistButton({
  listingId,
  disabled = false,
}: WishlistButtonProps) {
  const { isWishlisted, isPending, toggleWishlist, isLoading } = useWishlist();

  const active = isWishlisted(listingId);
  const pending = isPending(listingId);

  async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    await toggleWishlist(listingId);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || pending || isLoading}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      title={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full shadow-md backdrop-blur-md transition ${
        active
          ? "bg-[#E47B5D] text-white"
          : "bg-white/95 text-[#172B3A] hover:bg-[#D7F36B]"
      } disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : (
        <Heart size={19} fill={active ? "currentColor" : "none"} />
      )}
    </button>
  );
}
