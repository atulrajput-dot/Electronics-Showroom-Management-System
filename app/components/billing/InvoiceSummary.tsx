
'use client';

import React from 'react';
import { Calculator, Phone, ShoppingCart, User } from 'lucide-react';
import { CustomerDetails, Product } from '@/app/types/billing';

interface InvoiceSummaryProps {
  customer?: CustomerDetails;
  products?: Product[];
  subtotal: number;
  totalGST: number;
  discount: number;
  finalAmount: number;
  invoiceId?: string;
}

const InvoiceSummary: React.FC<InvoiceSummaryProps> = ({
  customer,
  products = [],
  subtotal,
  totalGST,
  discount,
  finalAmount,
  invoiceId,
}) => {
  // Don't show customer details if they're empty
  const hasCustomer = customer?.name && customer?.phone;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Calculator className="h-5 w-5 text-blue-600" />
          Invoice Summary
        </h2>
        {invoiceId && (
          <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
            #{invoiceId}
          </span>
        )}
      </div>

      {/* Customer Info - only show if available */}
      {hasCustomer && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <User className="h-4 w-4 text-gray-500" />
            <p className="text-gray-800 font-medium">{customer.name}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone className="h-4 w-4" />
            {customer.phone}
          </div>
          {customer.email && (
            <p className="text-sm text-gray-500 mt-1">{customer.email}</p>
          )}
        </div>
      )}

      {/* Products List */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <ShoppingCart className="h-4 w-4" />
          Items ({products.length})
        </h3>
        <div className="space-y-2">
          {products.map((p) => (
            <div key={p.id} className="flex justify-between text-sm border-b border-gray-100 pb-2">
              <span className="text-gray-600">
                {p.name} × {p.qty}
              </span>
              <span className="font-medium text-gray-800">
                ₹{(p.price * p.qty).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Billing Details */}
      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>GST</span>
          <span>₹{totalGST.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-red-600">
            <span>Discount</span>
            <span>-₹{discount.toFixed(2)}</span>
          </div>
        )}
        <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-lg">
          <span className="text-gray-800">Total</span>
          <span className="text-blue-600">₹{finalAmount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default InvoiceSummary;