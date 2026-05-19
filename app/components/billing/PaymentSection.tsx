
'use client';

import React from 'react';
import { CreditCard, User, Percent } from 'lucide-react';
import { PaymentDetails } from '@/app/types/billing';
import StaffSelect from './StaffSelect';

interface PaymentSectionProps {
  paymentDetails: PaymentDetails;
  onUpdate: (field: keyof PaymentDetails, value: string | number) => void;
}

const PaymentSection: React.FC<PaymentSectionProps> = ({ paymentDetails, onUpdate }) => {
  const paymentMethods = ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking'];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-blue-600" />
          Payment Details
        </h2>
        <p className="text-sm text-gray-500 mt-1">Select staff and payment method</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Staff Select */}
        <StaffSelect
          value={paymentDetails.staff}
          onChange={(value) => onUpdate('staff', value)}
        />

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <select
              value={paymentDetails.paymentMethod}
              onChange={(e) => onUpdate('paymentMethod', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white appearance-none"
            >
              <option value="">Select Payment Method</option>
              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Discount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Discount (₹)
          </label>
          <div className="relative">
            <Percent className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input
              type="number"
              value={paymentDetails.discount}
              onChange={(e) => onUpdate('discount', parseFloat(e.target.value) || 0)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSection;