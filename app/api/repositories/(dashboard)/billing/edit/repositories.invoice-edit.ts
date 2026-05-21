import { prisma } from '@/app/lib/prisma';

export const invoiceEditRepo = async (
  invoiceId: string,
  data: any
) => {
  const {
    customerDetails,
    products,
    paymentDetails,
    subtotal,
    totalGST,
    finalAmount,
  } = data;

  return await prisma.$transaction(async (tx) => {
    // Fetch the existing invoice to get current state
    const existingInvoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        items: true,
      },
    });

    if (!existingInvoice) {
      throw new Error('Invoice not found');
    }

    // Update or create customer
    let customer = await tx.customer.findUnique({
      where: {
        phone: customerDetails.phone,
      },
    });

    if (!customer) {
      // Try to find by email if provided
      if (customerDetails.email) {
        customer = await tx.customer.findFirst({
          where: {
            email: customerDetails.email,
          },
        });
      }

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            fullName: customerDetails.name,
            phone: customerDetails.phone,
            email: customerDetails.email,
            address: customerDetails.address,
          },
        });
      } else {
        // Update existing customer if found by email
        customer = await tx.customer.update({
          where: {
            id: customer.id,
          },
          data: {
            fullName: customerDetails.name,
            phone: customerDetails.phone,
            address: customerDetails.address,
          },
        });
      }
    } else {
      // Update existing customer if found by phone
      if (customerDetails.email || customerDetails.address || customerDetails.name) {
        customer = await tx.customer.update({
          where: {
            id: customer.id,
          },
          data: {
            fullName: customerDetails.name,
            ...(customerDetails.email && { email: customerDetails.email }),
            ...(customerDetails.address && { address: customerDetails.address }),
          },
        });
      }
    }

    // Verify staff exists
    const staff = await tx.staff.findFirst({
      where: {
        fullName: paymentDetails.staff,
      },
    });

    if (!staff) {
      throw new Error('Staff not found');
    }

    // Verify all products exist and have sufficient stock
    for (const item of products) {
      const product = await tx.product.findUnique({
        where: {
          id: item.id,
        },
      });

      if (!product) {
        throw new Error(
          `Product not found: ${item.name}`
        );
      }

      // Find existing item quantity for this product in the invoice
      const existingItem = existingInvoice.items.find(
        (i) => i.productId === item.id
      );
      const oldQty = existingItem?.quantity || 0;
      const qtyDifference = item.qty - oldQty;

      // Only check stock if quantity increased
      if (qtyDifference > 0 && product.stock < qtyDifference) {
        throw new Error(
          `Insufficient stock for ${item.name}`
        );
      }
    }

    // Handle product stock adjustments
    // First, revert old quantities
    for (const oldItem of existingInvoice.items) {
      await tx.product.update({
        where: { id: oldItem.productId },
        data: {
          stock: {
            increment: oldItem.quantity,
          },
        },
      });
    }

    // Delete existing invoice items
    await tx.invoiceItem.deleteMany({
      where: {
        invoiceId: invoiceId,
      },
    });

    // Update invoice
    const updatedInvoice = await tx.invoice.update({
      where: {
        id: invoiceId,
      },
      data: {
        customerId: customer.id,
        staffId: staff.id,
        subtotal,
        gstAmount: totalGST,
        discount: paymentDetails.discount,
        finalAmount,
        paymentMethod: paymentDetails.paymentMethod,
        paymentStatus: paymentDetails.paymentStatus,
        status: paymentDetails.invoiceStatus,
        items: {
          create: products.map((item: any) => ({
            productId: item.id,
            productName: item.name,
            quantity: item.qty,
            price: item.price,
            gst: item.gst,
            total: item.total,
          })),
        },
      },
      include: {
        customer: true,
        staff: true,
        items: true,
      },
    });

    // Deduct new quantities from product stock
    for (const item of products) {
      await tx.product.update({
        where: {
          id: item.id,
        },
        data: {
          stock: {
            decrement: item.qty,
          },
        },
      });
    }

    return updatedInvoice;
  });
};
