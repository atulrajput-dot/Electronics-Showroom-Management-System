

import fs from "fs";
import path from "path";
import { createProductRepo } from "@/app/api/repositories/(dashboard)/products/create/repositories.product-create";
import { AppError } from "@/app/lib/errors";

export const createProductService = async (data: any) => {
  if (!data) throw new AppError("No data provided", 400);
  if (!data.name || !data.brand || !data.category) {
    throw new AppError("Missing required fields", 400);
  }

  const imageFiles = data.imageFiles as File[] || [];
  const imageUrls: string[] = [];

  const uploadDir = path.join(process.cwd(), "public/uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }


  for (const file of imageFiles) {
    try {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const originalName = file.name.replace(/\s/g, "");
      const fileName = `${timestamp}-${randomString}-${originalName}`;

      const filePath = path.join(uploadDir, fileName);
      
      
      fs.writeFileSync(filePath, buffer);
      
      imageUrls.push(`/uploads/${fileName}`);
    } catch (error) {
      console.error('Error saving image:', error);
      throw new AppError(`Failed to save image: ${file.name}`, 500);
    }
  }


  try {
    const product = await createProductRepo({
      name: data.name,
      description: data.description || "",
      price: data.price,
      brand: data.brand,
      category: data.category,
      stock: data.stock,
      status: data.status || "active",
      imageUrl: imageUrls,
    });
    
    return product;
  } catch (error) {
    
    for (const imageUrl of imageUrls) {
      const imagePath = path.join(process.cwd(), "public", imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    throw new AppError("Failed to create product in database", 500);
  }
};