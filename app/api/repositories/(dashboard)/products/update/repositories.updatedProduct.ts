import { prisma } from "@/app/lib/prisma";



export interface ProductData {
  name: string;
  description: string;
  brand: string;
  category: string;
  stock: number;
  status: string;
  price: number;
  images?: string[];
}

export const productUpdatedRepository = async (
  id: string,
  data: ProductData
) => {
  return await prisma.product.update({
    where: {
      id,
    },
    data: {
      name: data.name,
      description: data.description || "",
      brand: data.brand,
      category: data.category,
      stock: data.stock,
      status: data.status || "active",
      price: data.price,
      ...(data.images ? { images: data.images } : {}),
    },
  });
};
