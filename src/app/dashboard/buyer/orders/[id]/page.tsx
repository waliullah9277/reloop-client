"use client";

import { useCallback, useEffect, useState } from "react";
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
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import {
  getOrderById,
  type BuyerOrder,
  type OrderStatus,
} from "@/services/order.service";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-BD", {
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

export default function BuyerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<BuyerOrder | null>(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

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
                    alt={order.product.title}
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
                  {order.product?.categoryName} · {order.product?.condition}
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

          {/* Delivery */}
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
                  {delivery.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#899198]">Phone Number</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#172B3A]">
                  <Phone size={15} />
                  {delivery.phone}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#899198]">Delivery Address</p>
                <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-[#172B3A]">
                  <MapPin size={16} className="mt-1 shrink-0" />
                  <span>
                    {delivery.address}, {delivery.city}
                    {delivery.postalCode ? ` - ${delivery.postalCode}` : ""}
                  </span>
                </p>
              </div>

              {delivery.note && (
                <div>
                  <p className="text-xs text-[#899198]">Delivery Note</p>
                  <p className="mt-1 text-sm text-[#172B3A]">{delivery.note}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="space-y-6">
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
                Cash on Delivery
              </div>
              <p className="mt-2 text-xs text-[#65717A]">
                Payment status:{" "}
                <span className="font-bold">{order.paymentStatus}</span>
              </p>
            </div>
          </div>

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
    </div>
  );
}
