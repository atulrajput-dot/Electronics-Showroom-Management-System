'use client';

import React, { useState, useRef } from 'react';
import {
  FileText,
  Printer,
  Send,
  CheckCircle,
  Loader2,
} from 'lucide-react';

import InvoicePDFDocument from './InvoicePDFDocument';

import {
  CustomerDetails,
  PaymentDetails,
  Product,
} from '@/app/types/billing';

import { showToast } from '../ui/toast';

interface InvoiceData {
  customerDetails: CustomerDetails;
  products: Product[];
  paymentDetails: PaymentDetails;
  subtotal: number;
  totalGST: number;
  finalAmount: number;
}

interface DownloadInvoiceProps {
  onCreateInvoice: () => void;
  invoiceData: InvoiceData;
}

const DownloadInvoice: React.FC<DownloadInvoiceProps> = ({
  onCreateInvoice,
  invoiceData,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const [isSendingEmail, setIsSendingEmail] =
    useState(false);

  const [showSuccess, setShowSuccess] =
    useState(false);

  const [showEmailSuccess, setShowEmailSuccess] =
    useState(false);

  const [invoiceId, setInvoiceId] =
    useState<string | null>(null);

  const [emailTo] = useState(
    invoiceData.customerDetails.email || ''
  );

  const printRef = useRef<HTMLDivElement>(null);

  const handleCreateInvoice = async () => {
    try {
      setIsLoading(true);

      if (!invoiceData.customerDetails.name) {
        showToast(
          'Customer name is required',
          'error'
        );
        return;
      }

      if (!invoiceData.customerDetails.phone) {
        showToast(
          'Customer phone is required',
          'error'
        );
        return;
      }

      if (invoiceData.products.length === 0) {
        showToast(
          'Please add at least one product',
          'error'
        );
        return;
      }

      if (!invoiceData.paymentDetails.staff) {
        showToast(
          'Please select staff',
          'error'
        );
        return;
      }

      if (!invoiceData.paymentDetails.paymentMethod) {
        showToast(
          'Please select payment method',
          'error'
        );
        return;
      }

      if (!invoiceData.paymentDetails.paymentStatus) {
        showToast(
          'Please select payment status',
          'error'
        );
        return;
      }

      if (!invoiceData.paymentDetails.invoiceStatus) {
        showToast(
          'Please select invoice status',
          'error'
        );
        return;
      }

      const tempId = `INV-${Date.now()
        .toString()
        .slice(-6)}`;

      const payload = {
        invoiceId: tempId,

        customerDetails:
          invoiceData.customerDetails,

        products: invoiceData.products,

        paymentDetails:
          invoiceData.paymentDetails,

        subtotal: invoiceData.subtotal,

        totalGST: invoiceData.totalGST,

        finalAmount: invoiceData.finalAmount,

        createdAt: new Date().toISOString(),
      };

      const res = await fetch(
        '/api/v1/billing/create',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            'Invoice creation failed'
        );
      }

      setInvoiceId(tempId);

      onCreateInvoice();

      showToast(
        'Invoice created successfully',
        'success'
      );

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (error: any) {
      console.error(error);

      showToast(
        error.message ||
          'Failed to create invoice',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = async () => {
    try {
      if (!invoiceData.customerDetails.name) {
        showToast(
          'Please select customer first',
          'error'
        );
        return;
      }

      if (
        !invoiceData.customerDetails.email
      ) {
        showToast(
          'Customer email is required',
          'error'
        );
        return;
      }

      if (
        !invoiceData.products ||
        invoiceData.products.length === 0
      ) {
        showToast(
          'Please add products before generating PDF',
          'error'
        );
        return;
      }

      showToast(
        'Generating PDF...',
        'success'
      );

      const { pdf } = await import(
        '@react-pdf/renderer'
      );

      const blob = await pdf(
        <InvoicePDFDocument
          invoiceData={{
            customerDetails:
              invoiceData.customerDetails,

            products: invoiceData.products,

            paymentDetails:
              invoiceData.paymentDetails,

            subtotal:
              invoiceData.subtotal,

            totalGST:
              invoiceData.totalGST,

            finalAmount:
              invoiceData.finalAmount,
          }}
          invoiceId={
            invoiceId ||
            `INV-${Date.now()}`
          }
        />
      ).toBlob();

      if (!blob) {
        throw new Error(
          'PDF generation failed'
        );
      }

      const url =
        URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = url;

      link.download = `invoice-${
        invoiceId || 'draft'
      }.pdf`;

      link.click();

      URL.revokeObjectURL(url);

      showToast(
        'PDF downloaded successfully',
        'success'
      );
    } catch (error) {
      console.error(error);

      showToast(
        'Failed to generate PDF',
        'error'
      );
    }
  };

  const handlePrint = () => {
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>
            Invoice ${invoiceId || 'draft'}
          </title>

          <meta charset="utf-8" />

          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }

            body {
              font-family:
                'Helvetica',
                'Arial',
                sans-serif;

              padding: 40px 20px;

              background: white;

              color: black;
            }

            .invoice-container {
              max-width: 800px;

              margin: 0 auto;

              background: white;
            }

            .invoice-header {
              text-align: center;

              margin-bottom: 30px;

              padding-bottom: 20px;

              border-bottom: 2px solid #333;
            }

            .invoice-title {
              font-size: 28px;

              font-weight: bold;

              margin-bottom: 10px;
            }

            .customer-section,
            .payment-section {
              margin-bottom: 30px;

              padding: 15px;

              background: #f9f9f9;

              border-radius: 8px;
            }

            .section-title {
              font-size: 18px;

              font-weight: bold;

              margin-bottom: 12px;

              color: #333;
            }

            .customer-info {
              line-height: 1.8;
            }

            .products-table {
              width: 100%;

              border-collapse: collapse;

              margin: 20px 0;
            }

            .products-table th,
            .products-table td {
              border: 1px solid #ddd;

              padding: 12px;

              text-align: left;
            }

            .products-table th {
              background-color: #f2f2f2;

              font-weight: bold;
            }

            .summary-section {
              margin-top: 20px;

              text-align: right;

              padding-top: 20px;

              border-top: 2px solid #333;
            }

            .summary-row {
              margin: 8px 0;
            }

            .total-row {
              font-size: 18px;

              font-weight: bold;

              margin-top: 10px;

              padding-top: 10px;

              border-top: 1px solid #ddd;
            }

            .footer {
              margin-top: 30px;

              text-align: center;

              font-size: 12px;

              color: #666;

              padding-top: 20px;

              border-top: 1px solid #ddd;
            }

            @media print {
              body {
                padding: 0;
                margin: 0;
              }
            }
          </style>
        </head>

        <body>
          <div class="invoice-container">

            <div class="invoice-header">
              <h1 class="invoice-title">
                INVOICE
              </h1>
            </div>

            <div class="customer-section">
              <h3 class="section-title">
                Customer Details
              </h3>

              <div class="customer-info">
                <p>
                  <strong>Name:</strong>
                  ${
                    invoiceData.customerDetails
                      .name
                  }
                </p>

                <p>
                  <strong>Phone:</strong>
                  ${
                    invoiceData.customerDetails
                      .phone
                  }
                </p>

                <p>
                  <strong>Email:</strong>
                  ${
                    invoiceData.customerDetails
                      .email || '-'
                  }
                </p>

                <p>
                  <strong>Address:</strong>
                  ${
                    invoiceData.customerDetails
                      .address || '-'
                  }
                </p>

                <p>
                  <strong>Invoice ID:</strong>
                  ${
                    invoiceId || 'Draft'
                  }
                </p>

                <p>
                  <strong>Date:</strong>
                  ${new Date().toLocaleDateString()}
                </p>
              </div>
            </div>

            <table class="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>GST</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                ${invoiceData.products
                  .map(
                    (p) => `
                    <tr>
                      <td>${p.name}</td>

                      <td>${p.qty}</td>

                      <td>
                        ₹${p.price.toLocaleString()}
                      </td>

                      <td>${p.gst}%</td>

                      <td>
                        ₹${p.total.toLocaleString()}
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>

            <div class="summary-section">

              <div class="summary-row">
                <strong>Subtotal:</strong>
                ₹${invoiceData.subtotal.toLocaleString()}
              </div>

              <div class="summary-row">
                <strong>GST:</strong>
                ₹${invoiceData.totalGST.toLocaleString()}
              </div>

              ${
                invoiceData.paymentDetails
                  .discount > 0
                  ? `
                <div class="summary-row">
                  <strong>Discount:</strong>
                  ₹${invoiceData.paymentDetails.discount.toLocaleString()}
                </div>
              `
                  : ''
              }

              <div class="total-row">
                <strong>Total Amount:</strong>

                ₹${invoiceData.finalAmount.toLocaleString()}
              </div>
            </div>

            <div class="payment-section">

              <h3 class="section-title">
                Payment Details
              </h3>

              <p>
                <strong>Staff:</strong>
                ${
                  invoiceData.paymentDetails
                    .staff
                }
              </p>

              <p>
                <strong>Payment Method:</strong>
                ${
                  invoiceData.paymentDetails
                    .paymentMethod
                }
              </p>

              <p>
                <strong>Payment Status:</strong>
                ${
                  invoiceData.paymentDetails
                    .paymentStatus
                }
              </p>

              <p>
                <strong>Invoice Status:</strong>
                ${
                  invoiceData.paymentDetails
                    .invoiceStatus
                }
              </p>

              <p>
                <strong>Discount Applied:</strong>

                ₹${invoiceData.paymentDetails.discount.toLocaleString()}
              </p>
            </div>

            <div class="footer">
              <p>
                Thank you for your business!
              </p>
            </div>
          </div>

          <script>
            window.onload = function () {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open(
      '',
      '_blank'
    );

    if (!printWindow) {
      showToast(
        'Please allow pop-ups to print',
        'error'
      );

      return;
    }

    printWindow.document.write(
      invoiceHTML
    );

    printWindow.document.close();
  };

  const handleSendEmail = async () => {
    try {
      const email =
        invoiceData.customerDetails
          .email || emailTo;

      if (!email) {
        showToast(
          'Customer email not found',
          'error'
        );

        return;
      }

      setIsSendingEmail(true);

      const { pdf } = await import(
        '@react-pdf/renderer'
      );

      const blob = await pdf(
        <InvoicePDFDocument
          invoiceData={invoiceData}
          invoiceId={invoiceId}
        />
      ).toBlob();

      const base64 =
        await new Promise<string>(
          (resolve, reject) => {
            const reader =
              new FileReader();

            reader.readAsDataURL(blob);

            reader.onloadend = () =>
              resolve(
                reader.result as string
              );

            reader.onerror = reject;
          }
        );

      const res = await fetch(
        '/api/v1/send-invoice',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            invoiceId,

            customerEmail: email,

            invoiceData,

            pdfBuffer: base64,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            'Email failed'
        );
      }

      showToast(
        'Email sent successfully',
        'success'
      );

      setShowEmailSuccess(true);

      setTimeout(() => {
        setShowEmailSuccess(false);
      }, 3000);
    } catch (err) {
      console.error(err);

      showToast(
        'Failed to send email',
        'error'
      );
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <>
      <div
        ref={printRef}
        className="bg-white rounded-lg shadow-sm border p-6"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />

            <h2 className="text-lg font-semibold text-gray-800">
              Invoice Actions
            </h2>
          </div>

          <div className="flex gap-3 flex-wrap">

            <button
              onClick={handleCreateInvoice}
              disabled={isLoading}
              className="px-5 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : showSuccess ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Created!
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Create Invoice
                </>
              )}
            </button>

            <button
              onClick={generatePDF}
              className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 shadow-sm"
            >
              <FileText className="w-4 h-4" />
              Download PDF
            </button>

            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-800 transition-all duration-200 flex items-center gap-2 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print Invoice
            </button>

            <button
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="px-5 py-2.5 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-all duration-200 disabled:opacity-50 flex items-center gap-2 shadow-sm"
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Email
                </>
              )}
            </button>
          </div>
        </div>

        {showSuccess && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />

            <div>
              <p className="text-sm font-medium text-green-800">
                Invoice created successfully!
              </p>

              <p className="text-xs text-green-600">
                Invoice #{invoiceId} has
                been created.
              </p>
            </div>
          </div>
        )}

        {showEmailSuccess && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />

            <div>
              <p className="text-sm font-medium text-green-800">
                Email sent successfully!
              </p>

              <p className="text-xs text-green-600">
                Invoice has been sent to{' '}
                {emailTo}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default DownloadInvoice;