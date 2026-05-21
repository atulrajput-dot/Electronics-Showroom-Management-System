import { prisma } from "@/app/lib/prisma";
import { Prisma } from "@prisma/client";

interface BillingRepositoryProps {
  page: number;
  limit: number;
  search: string;
  status: string;
}

export const getBillingRepositories = async ({
  page,
  limit,
  search,
  status,
}: BillingRepositoryProps) => {
  const skip = (page - 1) * limit;

  const where: Prisma.InvoiceWhereInput = {
    AND: [
      search
        ? {
            OR: [
              {
                invoiceNumber: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                customer: {
                  fullName: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
              {
                customer: {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {},
      status
        ? {
            paymentStatus: status as any,
          }
        : {},
    ],
  };

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },

      include: {
        customer: true,
        staff: true,
      },
    }),

    prisma.invoice.count({
      where,
    }),
  ]);

  return {
    invoices,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};