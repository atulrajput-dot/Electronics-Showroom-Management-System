import { prisma } from "@/app/lib/prisma";


interface Product {
  name: string;
  description?: string;
  price: number;
  brand: string;
  category: string;
  stock: number;
  status?: string;
  imageUrl?: string[];
}

export const createProductRepo = async (product: Product) => {
  return await prisma.product.create({
    data: {
      name: product.name,
      description: product.description || "",
      price: product.price,
      brand: product.brand,
      category: product.category,
      stock: product.stock,
      status: product.status || "active",
      images: product.imageUrl || [],
    },
  });
};