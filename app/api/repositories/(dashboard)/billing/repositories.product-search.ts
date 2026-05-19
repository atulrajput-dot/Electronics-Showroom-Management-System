import { prisma } from "@/app/lib/prisma";


export const searchProductsRepository =
  async (search: string) => {

    return await prisma.product.findMany({
      where: {
        OR: [
          {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            brand: {
              contains: search,
              mode: 'insensitive',
            },
          },
        ],

        status: 'active',
      },

      take: 10,

      orderBy: {
        createdAt: 'desc',
      },

      select: {
        id: true,
        name: true,
        brand: true,
        category: true,
        price: true,
        gst: true,
        stock: true,
        images:true,
      },
    });
  };