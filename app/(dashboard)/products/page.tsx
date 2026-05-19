"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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

const P = "px-4 py-3"; 

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchProducts = useCallback(async (pageNumber: number, searchText: string) => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/v1/products/get?page=${pageNumber}&limit=10&search=${encodeURIComponent(searchText)}`
      );

      const data = await res.json();
      if (data.success) {
        setProducts(data.data || []);
        setPage(data.pagination.page);
        setTotalPages(data.pagination.totalPages);
        setTotalProducts(data.pagination.total);
        setSelectedProducts([]);
      } else {
        setProducts([]);
      }
    } catch {
   
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1, debouncedSearch);
    }, 0);

    return () => clearTimeout(timer);
  }, [debouncedSearch, fetchProducts]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchProducts(newPage, debouncedSearch);
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((p) => p.id));
    }
  };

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
    if (selectedProducts.length === 0 || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const response = await fetch("/api/v1/products/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productIds: selectedProducts,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.error || data?.message || "Failed to delete selected products"
        );
      }

      const nextPage =
        selectedProducts.length === products.length && page > 1
          ? page - 1
          : page;

      setIsDeleteModalOpen(false);
      setSelectedProducts([]);
      await fetchProducts(nextPage, debouncedSearch);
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

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":   return "bg-green-100 text-green-800";
      case "inactive": return "bg-red-100 text-red-800";
      case "draft":    return "bg-yellow-100 text-yellow-800";
      default:         return "bg-gray-100 text-gray-800";
    }
  };

  const isAllSelected =
    products.length > 0 && selectedProducts.length === products.length;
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

      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all your products here</p>
        </div>
        <Link
          href="/products/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all inline-flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create Product
        </Link>
      </div>

     
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400 bg-white"
          />
        </div>
      </div>

    
      {loading && (
        <div className="py-12 flex justify-center text-gray-500">Loading...</div>
      )}

   
      {!loading && products.length === 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
          <p className="text-gray-500 text-lg">No products found</p>
        </div>
      )}

   
      {!loading && products.length > 0 && (
        <>
          <div className="mb-4 text-sm text-gray-500">
            Showing {products.length} of {totalProducts} products
          </div>

          <div className="relative overflow-x-auto border border-gray-200 rounded-xl">

         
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
                    className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-gray-900">
                    {selectedProducts.length} Product{selectedProducts.length > 1 ? "s" : ""} Selected
                  </span>
                </div>
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Selected
                </button>
              </div>
            )}

            <table className="w-full table-fixed">
             
              <colgroup><col style={{width:"48px"}}/><col style={{width:"220px"}}/><col style={{width:"120px"}}/><col style={{width:"120px"}}/><col style={{width:"100px"}}/><col style={{width:"72px"}}/><col style={{width:"90px"}}/><col style={{width:"60px"}}/></colgroup>

              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className={`${P}`}>
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                    />
                  </th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Product</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Brand</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Category</th>
                  <th className={`${P} text-right text-sm font-semibold text-gray-700`}>Price</th>
                  <th className={`${P} text-right text-sm font-semibold text-gray-700`}>Stock</th>
                  <th className={`${P} text-center text-sm font-semibold text-gray-700`}>Status</th>
                  <th className={`${P} text-center text-sm font-semibold text-gray-700`}>Edit</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className={`transition-colors ${
                      selectedProducts.includes(product.id)
                        ? "bg-blue-50 hover:bg-blue-50"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                 
                    <td className={`${P}`}>
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => handleSelectProduct(product.id)}
                        className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                      />
                    </td>

     
                    <td className={`${P}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                          {product.images && product.images.length > 0 ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              width={36}
                              height={36}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      </div>
                    </td>

                
                    <td className={`${P} text-sm text-gray-700 truncate`}>
                      {product.brand || "-"}
                    </td>

                  
                    <td className={`${P}`}>
                      <span className="inline-block max-w-full px-2 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700 truncate">
                        {product.category || "-"}
                      </span>
                    </td>
                    <td className={`${P} text-right text-sm font-semibold text-gray-900 whitespace-nowrap`}>
                      ₹{product.price.toLocaleString("en-IN")}
                    </td>

                
                    <td className={`${P} text-right text-sm text-gray-700`}>
                      {product.stock}
                    </td>

             
                    <td className={`${P} text-center`}>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(product.status)}`}>
                        {product.status || "active"}
                      </span>
                    </td>

                
                    <td className={`${P} text-center`}>
                      <Link
                        href={`/products/edit/${product.id}`}
                        className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

      
          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                datatype="number"
            
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
