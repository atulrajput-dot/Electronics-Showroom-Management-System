import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  brand: z.string().min(1, "Brand is required"),
  category: z.string().min(1, "Category is required"),
  price: z.number().positive("Price must be greater than 0"),
  stock: z.number().min(0, "Stock must be 0 or more"),
  description: z.string().optional(),
  status: z.string().optional(),
});

export const validateProduct = (data: any) => {
  return productSchema.safeParse(data);
};