'use client';

import React from 'react';
import {
  CreditCard,
  Percent,
  BadgeCheck,
  FileText,
} from 'lucide-react';

import { PaymentDetails } from '@/app/types/billing';
import StaffSelect from './StaffSelect';

interface PaymentSectionProps {
  paymentDetails: PaymentDetails;
  onUpdate: (field: keyof PaymentDetails, value: string | number) => void;
}

const PaymentSection: React.FC<PaymentSectionProps> = ({
  paymentDetails,
  onUpdate,
}) => {
  const paymentMethods = [
    { label: 'Cash', value: 'CASH' },
    { label: 'Credit Card', value: 'CREDIT_CARD' },
    { label: 'Debit Card', value: 'DEBIT_CARD' },
    { label: 'UPI', value: 'UPI' },
    { label: 'Net Banking', value: 'NET_BANKING' },

  ];

  const paymentStatuses = [
    { label: 'Paid', value: 'PAID' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Failed', value: 'FAILED' },
  ];

  const invoiceStatuses = [
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' },
    { label: 'Refunded', value: 'REFUNDED' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-blue-600" />
          Payment Details
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Manage billing payment and invoice status
        </p>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">

        {/* Staff */}
        <StaffSelect
          value={paymentDetails.staff}
          onChange={(value) => onUpdate('staff', value)}
        />

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Payment Method
          </label>

          <div className="relative">
            <CreditCard className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />

            <select
              value={paymentDetails.paymentMethod}
              onChange={(e) =>
                onUpdate('paymentMethod', e.target.value)
              }
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 bg-white"
            >
              <option value="">
                Select Method
              </option>

              {paymentMethods.map((method) => (
                <option
                  key={method.value}
                  value={method.value}
                >
                  {method.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Payment Status */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Payment Status
          </label>

          <div className="relative">
            <BadgeCheck className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />

            <select
              value={paymentDetails.paymentStatus}
              onChange={(e) =>
                onUpdate('paymentStatus', e.target.value)
              }
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 bg-white"
            >
              {paymentStatuses.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Invoice Status */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Invoice Status
          </label>

          <div className="relative">
            <FileText className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />

            <select
              value={paymentDetails.invoiceStatus}
              onChange={(e) =>
                onUpdate('invoiceStatus', e.target.value)
              }
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 bg-white"
            >
              {invoiceStatuses.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

   
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Discount (₹)
          </label>

          <div className="relative">
            <Percent className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />

            <input
              type="number"
              value={paymentDetails.discount}
              onChange={(e) =>
                onUpdate(
                  'discount',
                  parseFloat(e.target.value) || 0
                )
              }
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 bg-white"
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