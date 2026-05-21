'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import BillingForm from '@/app/components/billing/BillingForm';
import { Loader2 } from 'lucide-react';
import { showToast } from '@/app/components/ui/toast';

export default function EditBillingPage() {
  const params = useParams();
  const invoiceId = params.id as string;
  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `/api/v1/billing/get/${invoiceId}`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || 'Failed to fetch invoice');
        }

        setInitialData(data.data || data);
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load invoice';
        setError(errorMessage);
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 lg:p-6 flex items-center justify-center">
        <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white shadow-lg border border-gray-200">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-sm font-medium text-black">
            Loading invoice...
          </span>
        </div>
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-red-200 p-6">
            <h1 className="text-2xl font-bold text-red-600 mb-2">
              Error Loading Invoice
            </h1>
            <p className="text-gray-600">
              {error || 'Invoice not found. Please check the invoice ID.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <BillingForm
        invoiceId={invoiceId}
        initialData={initialData}
      />
    </div>
  );
}
