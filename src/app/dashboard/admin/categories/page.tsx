"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ImagePlus,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Power,
} from "lucide-react";

import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  updateAdminCategoryStatus,
  deleteAdminCategory,
} from "@/services/admin.service";

type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type CategoryStatus = "ALL" | "ACTIVE" | "INACTIVE";

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CategoryStatus>("ALL");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );

  // Safe pagination values
  const currentPage = Math.max(
    1,
    Number.isFinite(Number(pagination.page)) ? Number(pagination.page) : 1,
  );

  const pageLimit = Math.max(
    1,
    Number.isFinite(Number(pagination.limit)) ? Number(pagination.limit) : 10,
  );

  const totalItems = Math.max(
    0,
    Number.isFinite(Number(pagination.total)) ? Number(pagination.total) : 0,
  );

  const totalPages = Math.max(
    1,
    Number.isFinite(Number(pagination.totalPages))
      ? Number(pagination.totalPages)
      : 1,
  );

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageLimit + 1;

  const endItem = Math.min(currentPage * pageLimit, totalItems);

  const showMessage = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);

    window.setTimeout(() => {
      setMessage("");
    }, 3500);
  };

  const loadCategories = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getAdminCategories({
        page,
        limit: 10,
        search: search.trim(),
        status,
      });

      setCategories(result.categories ?? []);

      setPagination({
        page: Number(result.pagination?.page) || page,
        limit: Number(result.pagination?.limit) || 10,
        total: Number(result.pagination?.total) || 0,
        totalPages: Number(result.pagination?.totalPages) || 0,
      });
    } catch (error) {
      console.error("Failed to load categories:", error);

      showMessage(
        error instanceof Error ? error.message : "Failed to load categories",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadCategories();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadCategories]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setImage(null);
    setImagePreview("");
    setEditingCategory(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || "");
    setImage(null);
    setImagePreview(category.imageUrl || "");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    resetForm();
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Please select a valid image", "error");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showMessage("Image size must be less than 10MB", "error");
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      showMessage("Category name is required", "error");
      return;
    }

    setSaving(true);

    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, {
          name: name.trim(),
          description: description.trim(),
          image,
        });

        showMessage("Category updated successfully");
      } else {
        await createAdminCategory({
          name: name.trim(),
          description: description.trim(),
          image,
        });

        showMessage("Category created successfully");
      }

      setModalOpen(false);
      resetForm();

      if (!editingCategory) {
        setPage(1);
      } else {
        await loadCategories();
      }
    } catch (error) {
      console.error("Category save failed:", error);

      showMessage(
        error instanceof Error ? error.message : "Failed to save category",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (category: Category) => {
    const nextStatus = !category.isActive;

    setActionId(category.id);

    try {
      await updateAdminCategoryStatus(category.id, nextStatus);

      showMessage(
        nextStatus
          ? "Category activated successfully"
          : "Category deactivated successfully",
      );

      await loadCategories();
    } catch (error) {
      console.error("Status update failed:", error);

      showMessage(
        error instanceof Error
          ? error.message
          : "Failed to update category status",
        "error",
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    setActionId(category.id);

    try {
      await deleteAdminCategory(category.id);

      showMessage("Category deleted successfully");

      if (categories.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadCategories();
      }
    } catch (error) {
      console.error("Category deletion failed:", error);

      showMessage(
        error instanceof Error ? error.message : "Failed to delete category",
        "error",
      );
    } finally {
      setActionId(null);
    }
  };

  const handleStatusFilter = (value: CategoryStatus) => {
    setStatus(value);
    setPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#F6F4EE] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-[#E47B5D]">
            ADMIN / MANAGEMENT
          </p>

          <h1 className="text-2xl font-bold text-[#172B3A] sm:text-3xl">
            Category Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your marketplace categories from one place.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#264456]"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Feedback */}
      {message && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{message}</span>

          <button
            onClick={() => setMessage("")}
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Categories</p>
          <h2 className="mt-2 text-3xl font-bold text-[#172B3A]">
            {totalItems}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Categories</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {categories.filter((item) => item.isActive).length}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Active on this page</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Inactive Categories</p>
          <h2 className="mt-2 text-3xl font-bold text-[#E47B5D]">
            {categories.filter((item) => !item.isActive).length}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Inactive on this page</p>
        </div>
      </div>

      {/* Category Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-xl border border-gray-200 bg-[#F6F4EE] py-3 pl-11 pr-4 text-sm text-[#172B3A] outline-none transition focus:border-[#172B3A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "ACTIVE", "INACTIVE"] as CategoryStatus[]).map((item) => (
              <button
                key={item}
                onClick={() => handleStatusFilter(item)}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                  status === item
                    ? "bg-[#172B3A] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item === "ALL"
                  ? "All"
                  : item === "ACTIVE"
                    ? "Active"
                    : "Inactive"}
              </button>
            ))}

            <button
              onClick={loadCategories}
              disabled={loading}
              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
              title="Refresh categories"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-[#F6F4EE]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <Loader2
                      className="mx-auto animate-spin text-[#172B3A]"
                      size={28}
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading categories...
                    </p>
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <FolderOpen className="mx-auto text-gray-300" size={38} />

                    <p className="mt-3 font-semibold text-[#172B3A]">
                      No categories found
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Add a new category or change your search.
                    </p>

                    <button
                      onClick={openAddModal}
                      className="mt-4 text-sm font-semibold text-[#E47B5D] hover:underline"
                    >
                      + Create your first category
                    </button>
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F6F4EE]">
                          {category.imageUrl ? (
                            <Image
                              src={category.imageUrl}
                              alt={category.name}
                              fill
                              sizes="48px"
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <FolderOpen size={21} className="text-gray-400" />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-[#172B3A]">
                            {category.name}
                          </p>

                          <p className="mt-1 max-w-[250px] truncate text-xs text-gray-500">
                            {category.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                        {category.slug}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(category.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          category.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            category.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        />
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          disabled={actionId === category.id}
                          title="Edit category"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-[#172B3A] hover:bg-[#172B3A] hover:text-white disabled:opacity-50"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => handleStatusChange(category)}
                          disabled={actionId === category.id}
                          title={
                            category.isActive
                              ? "Deactivate category"
                              : "Activate category"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-amber-500 hover:bg-amber-500 hover:text-white disabled:opacity-50"
                        >
                          {actionId === category.id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Power size={15} />
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          disabled={actionId === category.id}
                          title="Delete category"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && categories.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-[#172B3A]">{startItem}</span>
              {" - "}
              <span className="font-semibold text-[#172B3A]">
                {endItem}
              </span> of{" "}
              <span className="font-semibold text-[#172B3A]">{totalItems}</span>{" "}
              categories
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="min-w-24 text-center text-sm font-medium text-[#172B3A]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172B3A]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-[#172B3A]">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {editingCategory
                    ? "Update your category information."
                    : "Create a new marketplace category."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Image */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172B3A]">
                  Category Image
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-[#F6F4EE] transition hover:border-[#172B3A]">
                  {imagePreview ? (
                    <div className="relative h-44 w-full">
                      <Image
                        src={imagePreview}
                        alt="Category preview"
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-9">
                      <ImagePlus size={30} className="text-gray-400" />

                      <p className="mt-3 text-sm font-medium text-[#172B3A]">
                        Click to upload image
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        JPEG, PNG, WebP or AVIF · Max 10MB
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setImagePreview(editingCategory?.imageUrl || "");
                    }}
                    className="mt-2 text-xs font-semibold text-red-500 hover:underline"
                  >
                    Remove selected image
                  </button>
                )}
              </div>

              {/* Name */}
              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Category Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Electronics"
                  required
                  maxLength={60}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-semibold text-[#172B3A]"
                >
                  Description
                </label>

                <textarea
                  id="category-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Write a short category description..."
                  rows={3}
                  maxLength={300}
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-gray-400 focus:border-[#172B3A]"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {description.length}/300
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#264456] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingCategory ? "Update Category" : "Create Category"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
