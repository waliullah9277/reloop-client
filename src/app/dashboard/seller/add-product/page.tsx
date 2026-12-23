"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  X,
  PackagePlus,
  Loader2,
  MapPin,
  Tag,
  Banknote,
  FileText,
  Shapes,
} from "lucide-react";
import { toast } from "sonner";

import {
  createSellerListing,
  getActiveCategories,
  type PublicCategory,
  type ListingCondition,
} from "@/services/admin.service";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const CONDITIONS: {
  value: ListingCondition;
  label: string;
  description: string;
}[] = [
  {
    value: "NEW",
    label: "Brand New",
    description: "Unused product",
  },
  {
    value: "LIKE_NEW",
    label: "Like New",
    description: "Almost no signs of use",
  },
  {
    value: "GOOD",
    label: "Good",
    description: "Minor signs of use",
  },
  {
    value: "FAIR",
    label: "Fair",
    description: "Visible signs of use",
  },
];

type SelectedImage = {
  id: string;
  file: File;
  preview: string;
};

export default function AddProductPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<ListingCondition>("GOOD");
  const [location, setLocation] = useState("");

  const [images, setImages] = useState<SelectedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await getActiveCategories();

        if (active) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Category loading error:", error);
        if (active) {
          toast.error("Failed to load categories");
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image.preview));
    };
  }, [images]);

  function handleImageSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      toast.error("You can upload a maximum of 5 images");
      event.target.value = "";
      return;
    }

    const validFiles: File[] = [];

    for (const file of selectedFiles) {
      if (validFiles.length >= remainingSlots) {
        toast.error(`Only ${remainingSlots} more image(s) can be added`);
        break;
      }

      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name} exceeds the 10 MB limit`);
        continue;
      }

      validFiles.push(file);
    }

    const newImages = validFiles.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((previous) => [...previous, ...newImages]);

    event.target.value = "";
  }

  function removeImage(id: string) {
    setImages((previous) => {
      const selected = previous.find((image) => image.id === id);

      if (selected) {
        URL.revokeObjectURL(selected.preview);
      }

      return previous.filter((image) => image.id !== id);
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a product title");
      return;
    }

    if (!description.trim()) {
      toast.error("Please enter a product description");
      return;
    }

    if (!categoryId) {
      toast.error("Please select a category");
      return;
    }

    const numericPrice = Number(price);

    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    if (!location.trim()) {
      toast.error("Please enter your product location");
      return;
    }

    if (images.length === 0) {
      toast.error("Please upload at least one product image");
      return;
    }

    if (images.length > MAX_IMAGES) {
      toast.error("You can upload a maximum of 5 images");
      return;
    }

    try {
      setSubmitting(true);

      await createSellerListing({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        price: numericPrice,
        condition,
        location: location.trim(),
        images: images.map((image) => image.file),
      });

      toast.success("Product submitted for approval!");

      images.forEach((image) => URL.revokeObjectURL(image.preview));

      setTitle("");
      setDescription("");
      setCategoryId("");
      setPrice("");
      setCondition("GOOD");
      setLocation("");
      setImages([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Create listing error:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to create listing",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F4EE] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard/seller"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#64748B] transition hover:text-[#172B3A]"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#82934A]">
                Seller Workspace
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-[#172B3A] sm:text-3xl">
                Add New Product
              </h1>

              <p className="mt-2 text-sm text-[#64748B]">
                Give your pre-loved product a new home.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-[#D7F36B]/60 bg-[#D7F36B]/30 px-4 py-2 text-xs font-semibold text-[#172B3A]">
              <PackagePlus size={15} />
              New Listing
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <section className="rounded-2xl border border-[#E7E5DD] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <FileText size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#172B3A]">Basic Information</h2>
                <p className="text-xs text-[#94A3B8]">
                  Tell buyers about your product.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="product-title"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Product Title <span className="text-red-500">*</span>
                </label>

                <input
                  id="product-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. iPhone 13 Pro 128GB"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#82934A] focus:ring-2 focus:ring-[#D7F36B]/30"
                  required
                />

                <p className="mt-1 text-right text-xs text-[#94A3B8]">
                  {title.length}/120
                </p>
              </div>

              <div>
                <label
                  htmlFor="product-description"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Product Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="product-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={5}
                  maxLength={3000}
                  placeholder="Describe your product, its features, condition, and any important details..."
                  className="w-full resize-y rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#82934A] focus:ring-2 focus:ring-[#D7F36B]/30"
                  required
                />

                <p className="mt-1 text-right text-xs text-[#94A3B8]">
                  {description.length}/3000
                </p>
              </div>
            </div>
          </section>

          {/* Category and Pricing */}
          <section className="rounded-2xl border border-[#E7E5DD] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <Tag size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#172B3A]">Category & Pricing</h2>
                <p className="text-xs text-[#94A3B8]">
                  Set a category and selling price.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-category"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  id="product-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={categoriesLoading}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] px-4 py-3 text-sm text-[#172B3A] outline-none focus:border-[#82934A] disabled:cursor-not-allowed disabled:opacity-60"
                  required
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select a category"}
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                {!categoriesLoading && categories.length === 0 && (
                  <p className="mt-2 text-xs text-red-500">
                    No active categories available.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-price"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Selling Price (BDT) <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Banknote
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82934A]"
                  />

                  <input
                    id="product-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="Enter your price"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none focus:border-[#82934A]"
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Condition and Location */}
          <section className="rounded-2xl border border-[#E7E5DD] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <Shapes size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#172B3A]">
                  Product Condition & Location
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Help buyers understand what they are purchasing.
                </p>
              </div>
            </div>

            <div className="mb-6">
              <label className="mb-3 block text-sm font-semibold text-[#172B3A]">
                Product Condition <span className="text-red-500">*</span>
              </label>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CONDITIONS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCondition(item.value)}
                    className={`rounded-xl border p-4 text-left transition ${
                      condition === item.value
                        ? "border-[#82934A] bg-[#D7F36B]/20 ring-2 ring-[#D7F36B]/30"
                        : "border-[#E2E8F0] bg-[#FAFAF8] hover:border-[#B9C58A]"
                    }`}
                  >
                    <span className="block text-sm font-bold text-[#172B3A]">
                      {item.label}
                    </span>

                    <span className="mt-1 block text-xs text-[#94A3B8]">
                      {item.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="product-location"
                className="mb-2 block text-sm font-semibold text-[#172B3A]"
              >
                Product Location <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82934A]"
                />

                <input
                  id="product-location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={150}
                  placeholder="e.g. Dhanmondi, Dhaka"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none focus:border-[#82934A]"
                  required
                />
              </div>
            </div>
          </section>

          {/* Product Images */}
          <section className="rounded-2xl border border-[#E7E5DD] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36B]/40 text-[#172B3A]">
                <ImagePlus size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#172B3A]">Product Images</h2>
                <p className="text-xs text-[#94A3B8]">
                  Upload clear photos of your product.
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={handleImageSelection}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FAFAF8]"
                >
                  <Image
                    src={image.preview}
                    alt={`Product image ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 180px"
                    className="object-cover"
                  />

                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 rounded-md bg-[#172B3A]/90 px-2 py-1 text-[10px] font-semibold text-white">
                      Main Image
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    aria-label="Remove image"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}

              {images.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5B0] bg-[#FAFAF8] text-[#82934A] transition hover:border-[#82934A] hover:bg-[#D7F36B]/10"
                >
                  <ImagePlus size={27} />

                  <span className="mt-2 text-xs font-semibold">Add Image</span>

                  <span className="mt-1 text-[10px] text-[#94A3B8]">
                    {images.length}/{MAX_IMAGES}
                  </span>
                </button>
              )}
            </div>

            <p className="mt-4 text-xs leading-5 text-[#94A3B8]">
              Accepted formats: JPEG, PNG, WebP and AVIF. Maximum 10 MB per
              image. Upload between 1 and 5 images.
            </p>
          </section>

          {/* Submission Notice */}
          <div className="rounded-xl border border-[#E8EBCB] bg-[#F3F7DE] p-4">
            <p className="text-sm font-semibold text-[#172B3A]">
              <span className="mr-1">ⓘ</span>
              Listing approval process
            </p>

            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Your product will be submitted for admin review. It will become
              visible to buyers after approval.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pb-8 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/seller"
              className="inline-flex items-center justify-center rounded-xl border border-[#DCE1D5] bg-white px-6 py-3 text-sm font-semibold text-[#64748B] transition hover:bg-[#F8F8F5]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting || categoriesLoading || categories.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#294657] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <PackagePlus size={17} />
                  Submit for Approval
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
