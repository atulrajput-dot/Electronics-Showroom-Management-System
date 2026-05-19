
import { InvoiceData } from '@/app/types/billing';

export const sendInvoiceEmail = async (
  invoiceData: InvoiceData,
  invoiceId: string,
  customerEmail: string,
  pdfBlob?: Blob
) => {
  try {
    const formData = new FormData();
    

    formData.append('invoiceData', JSON.stringify(invoiceData));
    formData.append('invoiceId', invoiceId);
    formData.append('customerEmail', customerEmail);
 
    if (pdfBlob) {
      formData.append('pdf', pdfBlob, `invoice-${invoiceId}.pdf`);
    }

    const response = await fetch('/api/v1/billing/send-invoice', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        invoiceData,
        invoiceId,
        customerEmail,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Error sending invoice email:', error);
    throw error;
  }
};