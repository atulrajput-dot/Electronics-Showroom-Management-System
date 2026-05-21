import { prisma } from "@/app/lib/prisma";

export const getInvoiceByIdRepo = async (
  id: string
) => {

  return prisma.invoice.findUnique({

    where: {
      id,
    },

    include: {

      customer: true,

      staff: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
        },
      },

      items: {
        include: {
          product: true,
        },
      },

    },

  });

};