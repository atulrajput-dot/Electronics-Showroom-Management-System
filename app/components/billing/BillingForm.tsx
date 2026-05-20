'use client';

import React, { useState, useMemo } from 'react';
import CustomerForm from './CustomerForm';
import ProductSearch from './ProductSearch';
import InvoiceTable from './InvoiceTable';
import PaymentSection from './PaymentSection';
import InvoiceSummary from './InvoiceSummary';
import DownloadInvoice from './DownloadInvoice';
import { CustomerDetails, PaymentDetails, Product, SearchProduct } from '@/app/types/billing';

const BillingForm = () => {
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [paymentDetails, setPaymentDetails] =
    useState<PaymentDetails>({
      staff: '',

      paymentMethod: 'CASH',

      paymentStatus: 'PAID',

      invoiceStatus: 'COMPLETED',

      discount: 0,
    });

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

  const handleCreateInvoice = async () => {

    if (
      !customerDetails.name ||
      !customerDetails.phone
    ) {
      alert('Please add customer details');

      return;
    }

    if (products.length === 0) {
      alert('Please add at least one product');

      return;
    }

    if (
      !paymentDetails.staff ||
      !paymentDetails.paymentMethod ||
      !paymentDetails.paymentStatus ||
      !paymentDetails.invoiceStatus
    ) {
      alert(
        'Please complete payment details'
      );

      return;
    }

    try {

      const response = await fetch(
        '/api/v1/billing/invoices',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            customerDetails,

            products,

            paymentDetails,

            subtotal,

            totalGST,

            finalAmount,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          'Failed to create invoice'
        );
      }

      await response.json();

      alert(
        'Invoice created successfully!'
      );

      setCustomerDetails({
        name: '',
        phone: '',
        email: '',
        address: '',
      });

      setProducts([]);

      setPaymentDetails({
        staff: '',

        paymentMethod: 'CASH',

        paymentStatus: 'PAID',

        invoiceStatus: 'COMPLETED',

        discount: 0,
      });

    } catch (error) {

      console.error(
        'Error creating invoice:',
        error
      );

      alert('Failed to create invoice');
    }
  };

  const invoiceData = {
    customerDetails,
    products,
    paymentDetails,
    subtotal,
    totalGST,
    finalAmount,
  };

  return (
    <div className="space-y-6">

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-800">Create Invoice</h1>
        <p className="text-sm text-gray-500 mt-1">Fill in the details to create a new invoice</p>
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
        onCreateInvoice={handleCreateInvoice}
        invoiceData={invoiceData}
      />
    </div>
  );
};

export default BillingForm;