import { prisma } from "@/app/lib/prisma";


export const getProductsRepo = async (
  skip: number,
  take: number,
  where: any
) => {
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip,
      take,
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.product.count({ where }),
  ]);

  return { products, total };
};