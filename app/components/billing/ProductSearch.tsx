
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Search, Package } from 'lucide-react';
import { SearchProduct } from '@/app/types/billing';

interface ProductSearchProps {
  onAddProduct: (product: SearchProduct) => void;
}

const ProductSearch: React.FC<ProductSearchProps> = ({ onAddProduct }) => {
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      if (search.length < 2) {
        setProducts([]);
        setShowDropdown(false);
        setNotFound(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        setNotFound(false);

        const res = await fetch(`/api/v1/billing/product-search?search=${search}`);
        
        if (!res.ok) throw new Error('Failed to fetch products');

        const data = await res.json();
        setProducts(data);
        setShowDropdown(true);

        if (data.length === 0) setNotFound(true);
      } catch (err) {
        console.error(err);
        setError('Something went wrong');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchProducts, 400);
    return () => clearTimeout(timeout);
  }, [search]);

  const handleSelectProduct = (product: SearchProduct) => {
    onAddProduct(product);
    setSearch('');
    setShowDropdown(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Package className="h-5 w-5 text-blue-600" />
          Product Search
        </h2>
        <p className="text-sm text-gray-500 mt-1">Search and add products to invoice</p>
      </div>

      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, brand, or category..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
          />
        </div>

        {showDropdown && (
          <div className="absolute z-50 mt-2 w-full rounded-lg border border-gray-200 bg-white shadow-xl">
            {loading && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-blue-600">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                Searching products...
              </div>
            )}

            {!loading && products.length > 0 && (
              <div className="max-h-72 overflow-y-auto">
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => handleSelectProduct(product)}
                    className="flex w-full items-center gap-3 border-b border-gray-100 px-4 py-3 text-left hover:bg-blue-50 transition-colors"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <img
                        src={product.images || 'https://via.placeholder.com/60'}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.brand} • {product.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">₹{product.price}</p>
                      <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!loading && notFound && (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">
                No products found for "{search}"
              </div>
            )}
          </div>
        )}

        {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
      </div>
    </div>
  );
};

export default ProductSearch;