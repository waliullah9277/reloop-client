"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { toast } from "sonner";

import {
  createReview,
  getOrderById,
  getOrderReviewStatus,
  markOrderAsDelivered,
  type BuyerOrder,
  type OrderStatus,
  type Review,
} from "@/services/order.service";

function formatPrice(price: number) {
  return `৳ ${Number(price || 0).toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "N/A";
  }

  return parsed.toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusStyle(status: OrderStatus) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700";

    case "CANCELLED":
      return "bg-red-50 text-red-700";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700";

    case "CONFIRMED":
      return "bg-indigo-50 text-indigo-700";

    default:
      return "bg-amber-50 text-amber-700";
  }
}

function BuyerOrderDetailsContent() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<BuyerOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const [confirmingDelivery, setConfirmingDelivery] = useState(false);
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);

  const [reviewStatusLoading, setReviewStatusLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [reviewed, setReviewed] = useState(false);
  const [existingReview, setExistingReview] = useState<Review | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Fetch order details
  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getOrderById(orderId);

      setOrder(response.data);
    } catch (error) {
      console.error("Order details error:", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to load order.",
      );

      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  // Fetch review status
  const fetchReviewStatus = useCallback(async () => {
    try {
      setReviewStatusLoading(true);

      const response = await getOrderReviewStatus(orderId);

      setReviewed(response.data.reviewed);
      setExistingReview(response.data.review || null);
    } catch (error) {
      console.error("Review status error:", error);
    } finally {
      setReviewStatusLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (order?.status === "DELIVERED") {
      void fetchReviewStatus();
    }
  }, [order?.status, fetchReviewStatus]);

  // Confirm delivery
  const handleConfirmDelivery = async () => {
    try {
      setConfirmingDelivery(true);

      const response = await markOrderAsDelivered(orderId);

      setOrder(response.data);
      setDeliveryDialogOpen(false);

      toast.success(response.message || "Delivery confirmed successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to confirm delivery.",
      );
    } finally {
      setConfirmingDelivery(false);
    }
  };

  // Submit review
  const handleSubmitReview = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters in your review.");
      return;
    }

    try {
      setReviewSubmitting(true);

      const response = await createReview({
        orderId,
        rating,
        comment: comment.trim(),
      });

      setExistingReview(response.data);
      setReviewed(true);
      setComment("");

      toast.success(response.message || "Your review has been submitted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to submit review.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#65717A]">
          <LoaderCircle size={20} className="animate-spin" />
          Loading order details...
        </div>
      </div>
    );
  }

  // Not found state
  if (!order) {
    return (
      <div className="rounded-2xl border border-[#E2E0D8] bg-white px-6 py-14 text-center">
        <Package size={40} className="mx-auto text-[#E47B5D]" />

        <h1 className="mt-4 font-heading text-xl font-bold text-[#172B3A]">
          Order not found
        </h1>

        <p className="mt-2 text-sm text-[#65717A]">
          This order could not be found or you do not have permission to view
          it.
        </p>

        <Link
          href="/dashboard/buyer/orders"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>
      </div>
    );
  }

  const delivery = order.deliveryInfo;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/buyer/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#65717A] hover:text-[#E47B5D]"
        >
          <ArrowLeft size={16} />
          Back to My Orders
        </Link>

        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E47B5D]">
              Order Information
            </p>

            <h1 className="mt-2 font-heading text-2xl font-bold text-[#172B3A] sm:text-3xl">
              Order Details
            </h1>

            <p className="mt-2 text-sm text-[#65717A]">{order.orderNumber}</p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${statusStyle(
              order.status,
            )}`}
          >
            {order.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {/* Buyer confirms delivery */}
      {order.status === "SHIPPED" && (
        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-base font-bold text-[#172B3A]">
                Has your product arrived?
              </h2>

              <p className="mt-1 text-sm leading-6 text-[#65717A]">
                Please confirm only after you have received the product.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDeliveryDialogOpen(true)}
              disabled={confirmingDelivery}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {confirmingDelivery ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}
              Confirm Delivery
            </button>
          </div>
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1fr_350px]">
        <div className="space-y-6">
          {/* Product */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Ordered Product
            </h2>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#F6F4EE]">
                {order.product?.image ? (
                  <Image
                    src={order.product.image}
                    alt={order.product.title || "Product"}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package className="text-[#A0A9AE]" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-[#172B3A]">
                  {order.product?.title || "ReLoop Product"}
                </h3>

                <p className="mt-2 text-xs text-[#899198]">
                  {order.product?.categoryName || "Marketplace"} ·{" "}
                  {order.product?.condition || "Used"}
                </p>

                <p className="mt-2 text-xs text-[#65717A]">
                  Seller: {order.sellerName}
                </p>

                <p className="mt-3 text-lg font-bold text-[#172B3A]">
                  {formatPrice(order.totalAmount)}
                </p>
              </div>
            </div>
          </div>

          {/* Delivery information */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <Truck size={19} />
              </div>

              <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                Delivery Information
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs text-[#899198]">Recipient</p>

                <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                  {delivery?.fullName || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#899198]">Phone Number</p>

                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#172B3A]">
                  <Phone size={15} />
                  {delivery?.phone || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#899198]">Delivery Address</p>

                <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-[#172B3A]">
                  <MapPin size={16} className="mt-1 shrink-0" />

                  <span>
                    {delivery?.address || "N/A"}
                    {delivery?.city ? `, ${delivery.city}` : ""}
                    {delivery?.postalCode ? ` - ${delivery.postalCode}` : ""}
                  </span>
                </p>
              </div>

              {delivery?.note && (
                <div>
                  <p className="text-xs text-[#899198]">Delivery Note</p>

                  <p className="mt-1 text-sm text-[#172B3A]">{delivery.note}</p>
                </div>
              )}
            </div>
          </div>

          {/* Review section */}
          {order.status === "DELIVERED" && (
            <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                  <Star size={19} />
                </div>

                <div>
                  <h2 className="font-heading text-lg font-bold text-[#172B3A]">
                    Rate Your Purchase
                  </h2>

                  <p className="mt-1 text-xs text-[#899198]">
                    Share your experience with this seller.
                  </p>
                </div>
              </div>

              {reviewStatusLoading ? (
                <div className="mt-6 flex items-center gap-2 text-sm text-[#65717A]">
                  <LoaderCircle size={17} className="animate-spin" />
                  Checking review status...
                </div>
              ) : reviewed ? (
                <div className="mt-5 rounded-xl bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                    <CheckCircle2 size={17} />
                    You have already reviewed this order.
                  </div>

                  {existingReview && (
                    <div className="mt-3">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={16}
                            fill={
                              index < existingReview.rating
                                ? "currentColor"
                                : "none"
                            }
                          />
                        ))}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-[#46545D]">
                        {existingReview.comment}
                      </p>
                    </div>
                  )}

                  <Link
                    href="/dashboard/buyer/reviews"
                    className="mt-3 inline-flex text-xs font-bold text-[#172B3A] underline underline-offset-4"
                  >
                    View all my reviews
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#65717A]">
                      Your Rating
                    </p>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: 5 }).map((_, index) => {
                        const value = index + 1;

                        return (
                          <button
                            key={value}
                            type="button"
                            aria-label={`Rate ${value} out of 5`}
                            onClick={() => setRating(value)}
                            className="rounded-md p-1 text-amber-500 transition hover:scale-110"
                          >
                            <Star
                              size={27}
                              fill={value <= rating ? "currentColor" : "none"}
                            />
                          </button>
                        );
                      })}

                      <span className="ml-2 text-xs font-bold text-[#172B3A]">
                        {rating}/5
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="mb-2 block text-xs font-semibold text-[#65717A]"
                    >
                      Your Review
                    </label>

                    <textarea
                      id="review-comment"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      minLength={5}
                      maxLength={1000}
                      rows={4}
                      required
                      placeholder="Tell others about the product and your buying experience..."
                      className="w-full resize-y rounded-xl border border-[#E2E0D8] bg-[#FAFAF8] p-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A0A9AE] focus:border-[#172B3A]"
                    />

                    <p className="mt-1 text-right text-[10px] text-[#899198]">
                      {comment.length}/1000
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={reviewSubmitting || comment.trim().length < 5}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewSubmitting && (
                      <LoaderCircle size={16} className="animate-spin" />
                    )}
                    Submit Review
                  </button>
                </form>
              )}
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Payment summary */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Payment Summary
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between text-sm text-[#65717A]">
                <span>Product price</span>
                <span>{formatPrice(order.unitPrice)}</span>
              </div>

              <div className="flex justify-between text-sm text-[#65717A]">
                <span>Quantity</span>
                <span>{order.quantity}</span>
              </div>

              <div className="border-t border-[#EAE8E0] pt-4">
                <div className="flex justify-between">
                  <span className="text-sm font-bold text-[#172B3A]">
                    Total
                  </span>

                  <span className="text-lg font-bold text-[#172B3A]">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172B3A]">
                <CreditCard size={17} />
                Stripe Payment
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-[#65717A]">Payment status</p>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-5 text-[#899198]">
                Your payment was processed securely through Stripe.
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5">
            <h2 className="font-heading text-lg font-bold text-[#172B3A]">
              Order Timeline
            </h2>

            <div className="mt-5 flex gap-3">
              <div className="flex flex-col items-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D7F36B]/40 text-[#172B3A]">
                  <CheckCircle2 size={17} />
                </span>

                <span className="mt-1 h-10 w-px bg-[#E2E0D8]" />
              </div>

              <div className="pb-7">
                <p className="text-sm font-bold text-[#172B3A]">Order placed</p>

                <p className="mt-1 text-xs text-[#899198]">
                  <CalendarDays className="mr-1 inline" size={12} />
                  {formatDate(order.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F4EE] text-[#899198]">
                <Clock3 size={16} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#172B3A]">
                  Current status
                </p>

                <p className="mt-1 text-xs text-[#899198]">
                  {order.status.replaceAll("_", " ")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-[#D7F36B]/20 p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#172B3A]" />

            <p className="text-xs leading-5 text-[#65717A]">
              Your order information is securely stored with ReLoop.
            </p>
          </div>
        </aside>
      </section>

      {/* Delivery confirmation dialog */}
      <Dialog
        open={deliveryDialogOpen}
        onOpenChange={(open) => {
          if (!confirmingDelivery) {
            setDeliveryDialogOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#D7F36B]/40 text-[#172B3A]">
              <Package size={22} />
            </div>

            <DialogTitle className="text-lg font-bold text-[#172B3A]">
              Confirm Product Delivery?
            </DialogTitle>

            <DialogDescription className="leading-6">
              Please confirm that you have received this product. Once
              confirmed, the order will be marked as delivered and you can
              submit a review for the seller.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-[#EAE8E0] bg-[#F6F4EE] p-4">
            <p className="text-sm font-semibold text-[#172B3A]">
              {order.product?.title || "ReLoop Product"}
            </p>

            <p className="mt-1 text-xs text-[#65717A]">
              Order {order.orderNumber}
            </p>
          </div>

          <DialogFooter className="mt-2 sm:flex-row">
            <button
              type="button"
              disabled={confirmingDelivery}
              onClick={() => setDeliveryDialogOpen(false)}
              className="rounded-xl border border-[#E2E0D8] px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F6F4EE] disabled:opacity-50"
            >
              Not yet
            </button>

            <button
              type="button"
              disabled={confirmingDelivery}
              onClick={() => void handleConfirmDelivery()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263F50] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {confirmingDelivery ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}

              {confirmingDelivery ? "Confirming..." : "Yes, I received it"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderDetailsFallback() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-[#65717A]">
        <LoaderCircle size={20} className="animate-spin" />
        Loading order details...
      </div>
    </div>
  );
}

export default function BuyerOrderDetailsPage() {
  return (
    <Suspense fallback={<OrderDetailsFallback />}>
      <BuyerOrderDetailsContent />
    </Suspense>
  );
}
