import { prisma } from '@/app/lib/prisma';

export const invoiceCreateRepo = async (
  data: any
) => {
  const {
    invoiceId,
    customerDetails,
    products,
    paymentDetails,
    subtotal,
    totalGST,
    finalAmount,
  } = data;

  return await prisma.$transaction(async (tx) => {

    let customer =
      await tx.customer.findUnique({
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


    const staff =
      await tx.staff.findFirst({
        where: {
          fullName: paymentDetails.staff,
        },
      });

    if (!staff) {
      throw new Error('Staff not found');
    }


    for (const item of products) {
      const product =
        await tx.product.findUnique({
          where: {
            id: item.id,
          },
        });

      if (!product) {
        throw new Error(
          `Product not found: ${item.name}`
        );
      }

      if (product.stock < item.qty) {
        throw new Error(
          `Insufficient stock for ${item.name}`
        );
      }
    }

  
    const invoice =
      await tx.invoice.create({
        data: {
          invoiceNumber: invoiceId,

          customerId: customer.id,

          staffId: staff.id,

          subtotal,

          gstAmount: totalGST,

          discount:
            paymentDetails.discount,

          finalAmount,

          paymentMethod:
            paymentDetails.paymentMethod,

          paymentStatus:
            paymentDetails.paymentStatus,

          status:
            paymentDetails.invoiceStatus,

          items: {
            create: products.map(
              (item: any) => ({
                productId: item.id,

                productName: item.name,

                quantity: item.qty,

                price: item.price,

                gst: item.gst,

                total: item.total,
              })
            ),
          },
        },

        include: {
          customer: true,
          staff: true,
          items: true,
        },
      });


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

    return invoice;
  });
};
