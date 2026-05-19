export interface Product {
  id: string;
  name: string;
  qty: number;
  price: number;
  gst: number;
  total: number;
  images?: string;
}

export interface CustomerDetails {
  id?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface PaymentDetails {
  staff: string;
  paymentMethod: string;
  discount: number;
}

export interface InvoiceData {
  customerDetails: CustomerDetails;
  products: Product[];
  paymentDetails: PaymentDetails;
  subtotal: number;
  totalGST: number;
  finalAmount: number;
}

export interface SearchProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  gst: number;
  stock: number;
  images?: string;
}