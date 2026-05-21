
import { ProductData, productUpdatedRepository } from "@/app/api/repositories/(dashboard)/products/update/repositories.updatedProduct";
import { validateProduct } from "@/app/api/middleware/(validators)/product.validator";
import fs from "fs";
import path from "path";
import { prisma } from "@/app/lib/prisma";

interface ProductUpdateData extends ProductData {
  existingImages?: string[];
  imageFiles?: File[];
}

const deleteUploadedImage = (imageUrl: string) => {
  if (!imageUrl.startsWith("/uploads/")) return;

  const uploadDir = path.join(process.cwd(), "public/uploads");
  const imagePath = path.join(process.cwd(), "public", imageUrl);
  const normalizedUploadDir = path.normalize(uploadDir);
  const normalizedImagePath = path.normalize(imagePath);

  if (!normalizedImagePath.startsWith(normalizedUploadDir)) return;

  try {
    if (fs.existsSync(normalizedImagePath)) {
      fs.unlinkSync(normalizedImagePath);
    }
  } catch (error) {
    console.warn("Failed to delete product image:", imageUrl, error);
  }
};

export const productUpdateService = async (
  id: string,
  data: ProductUpdateData
) => {

  if (!id) {
    throw {
      status: 400,
      message: "Product ID is required",
    };
  }

  if (!data) {
    throw {
      status: 400,
      message: "Product data is required",
    };
  }

  const result = validateProduct(data);

  
      if (!result.success) {
        throw {
          status: 400,
          message: "Validation failed",
        };
      }

  const existingProduct = await prisma.product.findUnique({
    where: {
      id,
    },
  });

  if (!existingProduct) {
    throw {
      status: 404,
      message: "Product not found",
    };
  }

  const imageFiles = data.imageFiles || [];
  const imageUrls = [...(data.existingImages || existingProduct.images)];
  const uploadedImageUrls: string[] = [];

  if (imageFiles.length > 0) {
    const uploadDir = path.join(process.cwd(), "public/uploads");

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    for (const file of imageFiles) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const originalName = file.name.replace(/\s/g, "");
      const fileName = `${timestamp}-${randomString}-${originalName}`;
      const filePath = path.join(uploadDir, fileName);

      fs.writeFileSync(filePath, buffer);

      const imageUrl = `/uploads/${fileName}`;
      uploadedImageUrls.push(imageUrl);
      imageUrls.push(imageUrl);
    }
  }

  try {
    const updatedProduct = await productUpdatedRepository(id, {
      ...result.data,
      description: result.data.description || "",
      status: result.data.status || "active",
      images: imageUrls,
    });

    const removedImageUrls = existingProduct.images.filter(
      (imageUrl) => !imageUrls.includes(imageUrl)
    );

    for (const imageUrl of removedImageUrls) {
      deleteUploadedImage(imageUrl);
    }

    return updatedProduct;
  } catch (error) {
    for (const imageUrl of uploadedImageUrls) {
      deleteUploadedImage(imageUrl);
    }

    throw error;
  }
};
