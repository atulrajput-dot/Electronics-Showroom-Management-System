'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CustomerForm from './CustomerForm';
import ProductSearch from './ProductSearch';
import InvoiceTable from './InvoiceTable';
import PaymentSection from './PaymentSection';
import InvoiceSummary from './InvoiceSummary';
import DownloadInvoice from './DownloadInvoice';
import { CustomerDetails, PaymentDetails, Product, SearchProduct } from '@/app/types/billing';
import { showToast } from '../ui/toast';
import { Loader2 } from 'lucide-react';

interface BillingFormProps {
  invoiceId?: string;
  initialData?: any;
}

const BillingForm: React.FC<BillingFormProps> = ({ invoiceId, initialData }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(!!invoiceId && !initialData);
  const isEditMode = !!invoiceId;
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    id: initialData?.customer?.id,
    name: initialData?.customer?.fullName || '',
    phone: initialData?.customer?.phone || '',
    email: initialData?.customer?.email || '',
    address: initialData?.customer?.address || '',
  });

  const [products, setProducts] = useState<Product[]>(
    initialData?.items?.map((item: any) => ({
      id: item.product?.id || item.productId,
      name: item.productName,
      qty: item.quantity,
      price: item.price,
      gst: item.gst,
      total: item.total,
      images: item.product?.images,
    })) || []
  );

  const [paymentDetails, setPaymentDetails] =
    useState<PaymentDetails>({
      staff: initialData?.staff?.fullName || '',
      paymentMethod: initialData?.paymentMethod || 'CASH',
      paymentStatus: initialData?.paymentStatus || 'PAID',
      invoiceStatus: initialData?.status || 'COMPLETED',
      discount: initialData?.discount || 0,
    });

  // Load initial data if provided
  useEffect(() => {
    if (initialData && !isLoading) {
      setCustomerDetails({
        id: initialData?.customer?.id,
        name: initialData?.customer?.fullName || '',
        phone: initialData?.customer?.phone || '',
        email: initialData?.customer?.email || '',
        address: initialData?.customer?.address || '',
      });
      setProducts(
        initialData?.items?.map((item: any) => ({
          id: item.product?.id || item.productId,
          name: item.productName,
          qty: item.quantity,
          price: item.price,
          gst: item.gst,
          total: item.total,
          images: item.product?.images,
        })) || []
      );
      setPaymentDetails({
        staff: initialData?.staff?.fullName || '',
        paymentMethod: initialData?.paymentMethod || 'CASH',
        paymentStatus: initialData?.paymentStatus || 'PAID',
        invoiceStatus: initialData?.status || 'COMPLETED',
        discount: initialData?.discount || 0,
      });
    }
  }, [initialData, isLoading]);

  const addProduct = (product: SearchProduct) => {

    const existingProduct = products.find(p => p.id === product.id);
    if (existingProduct) {

      updateProduct(product.id, 'qty', existingProduct.qty + 1);
      return;
    }

    const newProduct: Product = {
      id: product.id,
      name: product.name,
      qty: 1,
      price: product.price,
      gst: product.gst,
      total: product.price + (product.price * product.gst) / 100,
      images: product.images,
    };

    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (id: string, field: keyof Product, value: string | number) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) => {
        if (product.id === id) {
          const updatedProduct = { ...product, [field]: value };

          if (field === 'qty' || field === 'price' || field === 'gst') {
            const qty = field === 'qty' ? Number(value) : product.qty;
            const price = field === 'price' ? Number(value) : product.price;
            const gst = field === 'gst' ? Number(value) : product.gst;
            updatedProduct.total = qty * price * (1 + gst / 100);
          }
          return updatedProduct;
        }
        return product;
      })
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prevProducts) => prevProducts.filter((product) => product.id !== id));
  };

  const updateCustomerDetails = (field: keyof CustomerDetails, value: string) => {
    setCustomerDetails((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updatePaymentDetails = (field: keyof PaymentDetails, value: string | number) => {
    setPaymentDetails((prev) => ({ ...prev, [field]: value }));
  };


  const subtotal = useMemo(() =>
    products.reduce((sum, product) => sum + product.qty * product.price, 0),
    [products]
  );

  const totalGST = useMemo(() =>
    products.reduce((sum, product) => sum + (product.qty * product.price * product.gst) / 100, 0),
    [products]
  );

  const finalAmount = useMemo(() =>
    subtotal + totalGST - (paymentDetails.discount || 0),
    [subtotal, totalGST, paymentDetails.discount]
  );



  const invoiceData = {
    customerDetails,
    products,
    paymentDetails,
    subtotal,
    totalGST,
    finalAmount,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white shadow-lg border border-gray-200">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-sm font-medium text-black">
            Loading invoice details...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Invoice' : 'Create Invoice'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {isEditMode 
            ? 'Update the invoice details below' 
            : 'Fill in the details to create a new invoice'}
        </p>
      </div>


      <CustomerForm
        customerDetails={customerDetails}
        onUpdate={updateCustomerDetails}
      />

      <ProductSearch onAddProduct={addProduct} />

      <InvoiceTable
        products={products}
        onUpdateProduct={updateProduct}
        onDeleteProduct={deleteProduct}
      />

      <PaymentSection
        paymentDetails={paymentDetails}
        onUpdate={updatePaymentDetails}
      />


      {products.length > 0 && (
        <InvoiceSummary
          customer={customerDetails}
          products={products}
          subtotal={subtotal}
          totalGST={totalGST}
          discount={paymentDetails.discount}
          finalAmount={finalAmount}
        />
      )}


      <DownloadInvoice
        invoiceData={invoiceData}
        isEditMode={isEditMode}
        invoiceId={invoiceId}
        onEditSuccess={() => {
          router.push('/billing');
        }}
      />
    </div>
  );
};

export default BillingForm;