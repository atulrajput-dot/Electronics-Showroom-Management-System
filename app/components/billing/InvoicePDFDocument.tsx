'use client';

import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: 'Helvetica',
    backgroundColor: 'white',
  },

  header: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },

  invoiceTitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 30,
    fontWeight: 'bold',
    color: '#333',
  },

  customerSection: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 5,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },

  customerInfo: {
    fontSize: 10,
    lineHeight: 1.5,
  },

  infoRow: {
    marginBottom: 3,
  },

  productsTable: {
    marginTop: 15,
    marginBottom: 15,
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingVertical: 8,
    paddingHorizontal: 5,
    fontWeight: 'bold',
  },

  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 6,
    paddingHorizontal: 5,
  },

  colProduct: {
    flex: 3,
    fontSize: 9,
  },
  colQty: {
    flex: 1,
    fontSize: 9,
    textAlign: 'center',
  },
  colPrice: {
    flex: 1.5,
    fontSize: 9,
    textAlign: 'right',
  },
  colGst: {
    flex: 1,
    fontSize: 9,
    textAlign: 'center',
  },
  colTotal: {
    flex: 1.5,
    fontSize: 9,
    textAlign: 'right',
  },

  summarySection: {
    marginTop: 20,
    alignItems: 'flex-end',
    borderTopWidth: 2,
    borderTopColor: '#333',
    paddingTop: 15,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 6,
  },

  summaryLabel: {
    fontSize: 10,
    marginRight: 20,
  },

  summaryValue: {
    fontSize: 10,
    width: 100,
    textAlign: 'right',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },

  totalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 20,
  },

  totalValue: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 100,
    textAlign: 'right',
    color: '#1d4ed8',
  },

  paymentSection: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 5,
  },

  footer: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 9,
    color: '#666',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 15,
  },

  discountText: {
    color: '#dc2626',
  },
});

const InvoicePDFDocument = ({ invoiceData, invoiceId }: any) => {
  const {
    customerDetails,
    products,
    paymentDetails,
    subtotal,
    totalGST,
    finalAmount,
  } = invoiceData;

  // Calculate total with individual product totals (using qty * price)
  const productTotal = products.reduce((sum: number, p: any) => sum + (p.price * p.qty), 0);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header */}
        <Text style={styles.header}>ELECTRONICS STORE</Text>
        <Text style={styles.invoiceTitle}>INVOICE</Text>

        {/* Customer Section */}
        <View style={styles.customerSection}>
          <Text style={styles.sectionTitle}>Customer Details:</Text>
          <View style={styles.customerInfo}>
            <Text style={styles.infoRow}>Name: {customerDetails.name}</Text>
            <Text style={styles.infoRow}>Phone: {customerDetails.phone}</Text>
            <Text style={styles.infoRow}>Email: {customerDetails.email}</Text>
            <Text style={styles.infoRow}>Address: {customerDetails.address}</Text>
            <Text style={styles.infoRow}>Invoice ID: {invoiceId || 'Draft'}</Text>
            <Text style={styles.infoRow}>Date: {new Date().toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Products Table */}
        <View style={styles.productsTable}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={styles.colProduct}>Product</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Price (₹)</Text>
            <Text style={styles.colGst}>GST (%)</Text>
            <Text style={styles.colTotal}>Total (₹)</Text>
          </View>

          {/* Table Rows */}
          {products.map((p: any, i: number) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.colProduct}>{p.name}</Text>
              <Text style={styles.colQty}>{p.qty}</Text>
              <Text style={styles.colPrice}>₹{p.price.toLocaleString()}</Text>
              <Text style={styles.colGst}>{p.gst}%</Text>
              <Text style={styles.colTotal}>₹{(p.price * p.qty).toLocaleString()}</Text>
            </View>
          ))}
        </View>

        {/* Summary Section */}
        <View style={styles.summarySection}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>GST:</Text>
            <Text style={styles.summaryValue}>₹{totalGST.toLocaleString()}</Text>
          </View>
          
          {paymentDetails.discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, styles.discountText]}>Discount:</Text>
              <Text style={[styles.summaryValue, styles.discountText]}>-₹{paymentDetails.discount.toLocaleString()}</Text>
            </View>
          )}
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>₹{finalAmount.toLocaleString()}</Text>
          </View>
        </View>

        {/* Payment Section */}
        <View style={styles.paymentSection}>
          <Text style={styles.sectionTitle}>Payment Details:</Text>
          <Text style={styles.infoRow}>Staff: {paymentDetails.staff}</Text>
          <Text style={styles.infoRow}>Payment Method: {paymentDetails.paymentMethod}</Text>
          <Text style={styles.infoRow}>Discount Applied: ₹{paymentDetails.discount.toLocaleString()}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDFDocument;