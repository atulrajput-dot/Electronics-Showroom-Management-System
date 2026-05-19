
'use client';

import React from 'react';
import { Trash2, Package } from 'lucide-react';
import { Product } from '@/app/types/billing';

interface InvoiceTableProps {
  products: Product[];
  onUpdateProduct: (id: string, field: keyof Product, value: string | number) => void;
  onDeleteProduct: (id: string) => void;
}

const InvoiceTable: React.FC<InvoiceTableProps> = ({
  products,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2">
            <Package className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Invoice Products</h2>
            <p className="text-sm text-gray-500">Manage selected products</p>
          </div>
        </div>
        {products.length > 0 && (
          <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            {products.length} {products.length === 1 ? 'Item' : 'Items'}
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12">
          <div className="mb-4 rounded-full bg-gray-100 p-4">
            <Package className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-700">No products added</h3>
          <p className="mt-1 text-sm text-gray-500">Search and add products to create invoice</p>
        </div>
      ) : (
        <>
          <div className="overflow-auto max-h-96">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-700">Product</th>
                  <th className="px-6 py-3 text-center font-semibold text-gray-700">Qty</th>
                  <th className="px-6 py-3 text-right font-semibold text-gray-700">Price (₹)</th>
                  <th className="px-6 py-3 text-center font-semibold text-gray-700">GST %</th>
                  <th className="px-6 py-3 text-right font-semibold text-gray-700">Total (₹)</th>
                  <th className="px-6 py-3 text-center font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {product.images && (
                          <img
                            src={product.images}
                            alt={product.name}
                            className="h-10 w-10 rounded-lg object-cover border border-gray-200"
                          />
                        )}
                        <input
                          type="text"
                          value={product.name}
                          onChange={(e) => onUpdateProduct(product.id, 'name', e.target.value)}
                          placeholder="Product name"
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <input
                        type="number"
                        min={1}
                        value={product.qty}
                        onChange={(e) => onUpdateProduct(product.id, 'qty', Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 rounded-md border border-gray-300 px-2 py-2 text-center text-sm text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                      />
                    </td>
                    <td className="px-6 py-3">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={product.price}
                        onChange={(e) => onUpdateProduct(product.id, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-right text-sm text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                      />
                    </td>
                    <td className="px-6 py-3">
                      <select
                        value={product.gst}
                        onChange={(e) => onUpdateProduct(product.id, 'gst', parseInt(e.target.value))}
                        className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                      >
                        <option value={0}>0%</option>
                        <option value={5}>5%</option>
                        <option value={12}>12%</option>
                        <option value={18}>18%</option>
                        <option value={28}>28%</option>
                      </select>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="font-medium text-gray-800">₹{product.total.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <button
                        onClick={() => onDeleteProduct(product.id)}
                        className="rounded-md p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3">
            <p className="text-sm text-gray-500">Total Products</p>
            <p className="text-sm font-medium text-gray-700">{products.length}</p>
          </div>
        </>
      )}
    </div>
  );
};

export default InvoiceTable;