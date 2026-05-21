import { prisma } from "@/app/lib/prisma";

export const deleteInvoiceRepo = async (
  invoiceIds: string[]
) => {
  return prisma.invoice.deleteMany({
    where: {
      id: {
        in: invoiceIds,
      },
    },
  });
};