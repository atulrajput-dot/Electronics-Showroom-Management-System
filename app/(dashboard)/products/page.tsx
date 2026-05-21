"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Trash2, Package, Edit } from "lucide-react";
import DeleteConfirmationModal from "@/app/components/products/DeleteConfirmationModal";

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  brand: string;
  category: string;
  status: string;
  images: string[];
  description?: string;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
};

const getStatusBadge = (status: string) => {
  switch (status?.toLowerCase()) {
    case "active":
      return { backgroundColor: "#f0fdf4", color: "#15803d", dot: "#22c55e" };
    case "inactive":
      return { backgroundColor: "#fff1f2", color: "#dc2626", dot: "#ef4444" };
    case "draft":
      return { backgroundColor: "#fefce8", color: "#a16207", dot: "#eab308" };
    default:
      return { backgroundColor: "#f9fafb", color: "#6b7280", dot: "#9ca3af" };
  }
};

const SkeletonRow = () => (
  <tr>
    <td className="px-4 py-3">
      <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gray-200 animate-pulse shrink-0" />
        <div className="space-y-1.5">
          <div className="h-3 w-28 bg-gray-200 rounded-full animate-pulse" />
        </div>
      </div>
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-24 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-28 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-24 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-20 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3 text-center">
      <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse mx-auto" />
    </td>
    <td className="px-4 py-3">
      <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
    </td>
  </tr>
);

const STATUS_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Draft", value: "draft" },
];

function StatusFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = STATUS_OPTIONS.find((o) => o.value === value) ?? STATUS_OPTIONS[0];

  return (
    <div ref={ref} className="relative shrink-0" style={{ minWidth: "148px" }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`w-full h-11 flex items-center justify-between gap-2 px-3 text-sm border rounded-xl bg-white transition-all ${
          open
            ? "border-blue-500 ring-2 ring-blue-500 text-gray-900"
            : "border-gray-200 text-gray-700 hover:border-gray-300"
        }`}
      >
        <span>{selected.label}</span>
        <svg
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.15s ease",
          }}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg py-1 overflow-hidden">
          {STATUS_OPTIONS.map((opt) => {
            const isActive = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm text-left transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {isActive && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchProducts = useCallback(
    async (pageNumber: number, searchText: string, status: string) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: pageNumber.toString(),
          limit: "10",
          search: searchText,
        });
        if (status) params.set("status", status);

        const res = await fetch(`/api/v1/products/get?${params.toString()}`);
        const data = await res.json();

        if (data.success) {
          setProducts(data.data || []);
          setPage(data.pagination.page);
          setTotalPages(data.pagination.totalPages || 1);
          setTotalProducts(data.pagination.total || 0);
          setSelectedProducts([]);
        } else {
          setProducts([]);
          setTotalProducts(0);
          setTotalPages(1);
          setSelectedProducts([]);
        }
      } catch {
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(1);
        setSelectedProducts([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchProducts(1, debouncedSearch, statusFilter);
  }, [debouncedSearch, fetchProducts, statusFilter]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchProducts(newPage, debouncedSearch, statusFilter);
    }
  };

  const handleSelectProduct = (productId: string) =>
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );

  const handleSelectAll = () =>
    setSelectedProducts(
      selectedProducts.length === products.length ? [] : products.map((p) => p.id)
    );

  const handleBulkDelete = () => {
    if (selectedProducts.length === 0) return;
    setDeleteError("");
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setIsDeleteModalOpen(false);
    setDeleteError("");
  };

  const confirmBulkDelete = async () => {
    if (!selectedProducts.length || deleting) return;
    try {
      setDeleting(true);
      setDeleteError("");
      const response = await fetch("/api/v1/products/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: selectedProducts }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data?.error || data?.message || "Failed to delete selected products"
        );
      const nextPage =
        selectedProducts.length === products.length && page > 1 ? page - 1 : page;
      setIsDeleteModalOpen(false);
      setSelectedProducts([]);
      await fetchProducts(nextPage, debouncedSearch, statusFilter);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Failed to delete selected products"
      );
    } finally {
      setDeleting(false);
    }
  };

  const isAllSelected = products.length > 0 && selectedProducts.length === products.length;
  const hasSelection = selectedProducts.length > 0;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <DeleteConfirmationModal
        open={isDeleteModalOpen}
        count={selectedProducts.length}
        loading={deleting}
        error={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={confirmBulkDelete}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage all your products here
          </p>
        </div>

        <Link
          href="/products/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all inline-flex items-center gap-2"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Create Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, brand, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400 bg-white transition-all"
          />
        </div>

        <StatusFilter value={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* Empty State */}
      {!loading && products.length === 0 && (
        <div className="border-2 border-dashed border-gray-200 rounded-2xl py-16 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
            <Package className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500">No products found</p>
          <Link
            href="/products/create"
            className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Create your first product
          </Link>
        </div>
      )}

      {/* Products Table */}
      {(loading || products.length > 0) && (
        <>
          <div className="relative overflow-x-auto border border-gray-200 rounded-xl mt-4">
            {/* Bulk Delete Bar */}
            {hasSelection && (
              <div
                className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 bg-blue-50 border-b border-blue-200 rounded-t-xl"
                style={{ height: "49px" }}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-gray-800">
                    {selectedProducts.length} Product{selectedProducts.length > 1 ? "s" : ""} Selected
                  </span>
                </div>

                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Selected
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full table-fixed min-w-[800px]">
                <colgroup>
                  <col style={{ width: "48px" }} />
                  <col style={{ width: "220px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "100px" }} />
                  <col style={{ width: "110px" }} />
                  <col style={{ width: "60px" }} />
                </colgroup>

                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Product
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Brand
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Stock
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {/* Loading Skeletons */}
                  {loading &&
                    Array.from({ length: 7 }).map((_, i) => (
                      <SkeletonRow key={i} />
                    ))}

                  {/* Product Rows */}
                  {!loading &&
                    products.map((product) => {
                      const selected = selectedProducts.includes(product.id);
                      const statusStyle = getStatusBadge(product.status);
                      return (
                        <tr
                          key={product.id}
                          className={`transition-colors ${
                            selected ? "bg-blue-50" : "hover:bg-gray-50"
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => handleSelectProduct(product.id)}
                              className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                            />
                          </td>

                          {/* Product Info */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-lg shrink-0 overflow-hidden bg-gray-100 flex items-center justify-center">
                                {product.images && product.images.length > 0 ? (
                                  <Image
                                    src={product.images[0]}
                                    alt={product.name}
                                    width={36}
                                    height={36}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Package className="w-4 h-4 text-gray-400" />
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate leading-snug">
                                  {product.name}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Brand */}
                          <td className="px-4 py-3 text-sm text-gray-600 truncate">
                            {product.brand || "—"}
                          </td>

                          {/* Category */}
                          <td className="px-4 py-3 text-sm text-gray-600 truncate">
                            {product.category || "—"}
                          </td>

                          {/* Price */}
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                            {formatPrice(product.price)}
                          </td>

                          {/* Stock */}
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {product.stock}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <div className="flex justify-center">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap capitalize"
                                style={{
                                  backgroundColor: statusStyle.backgroundColor,
                                  color: statusStyle.color,
                                }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: statusStyle.dot,
                                  }}
                                />
                                {product.status || "active"}
                              </span>
                            </div>
                          </td>

                          {/* Action Buttons */}
                          <td className="px-4 py-3">
                            <Link
                              href={`/products/edit/${product.id}`}
                              className="inline-flex items-center justify-center p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-5">
            <p className="text-sm text-gray-500">
              Page{" "}
              <span className="font-medium text-gray-700">{page}</span> of{" "}
              <span className="font-medium text-gray-700">{totalPages}</span>
              {totalProducts > 0 && (
                <span className="ml-2">• {totalProducts} total products</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}