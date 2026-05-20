import { z } from 'zod';

export const createInvoiceSchema = z.object({
  invoiceId: z.string().min(1),

  customerDetails: z.object({
    id: z.string().optional(),
    name: z.string().min(2),
    phone: z.string().min(10),
    email: z.string().email().optional().or(z.literal('')),
    address: z.string().optional(),
  }),

  products: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      qty: z.number().min(1),
      price: z.number().min(0),
      gst: z.number().min(0),
      total: z.number().min(0),
    })
  ).min(1),

  paymentDetails: z.object({
    staff: z.string().min(1),

    paymentMethod: z.enum([
      'CASH',
      'CREDIT_CARD',
      'DEBIT_CARD',
      'UPI',
      'NET_BANKING',
    ]),

    paymentStatus: z.enum([
      'PAID',
      'PENDING',
      'FAILED',
    ]),

    invoiceStatus: z.enum([
      'COMPLETED',
      'CANCELLED',
      'REFUNDED',
    ]),

    discount: z.number().min(0),
  }),

  subtotal: z.number().min(0),
  totalGST: z.number().min(0),
  finalAmount: z.number().min(0),
});