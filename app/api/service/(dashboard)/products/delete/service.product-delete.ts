import fs from "fs";
import path from "path";
import {
    getProductsForDeleteRepository,
    productDeleteRepository
} from "@/app/api/repositories/(dashboard)/products/delete/repositories.product-delete";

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

export const productDeleteService = async (productIds: string[])=>
{

    if(!productIds || productIds.length === 0){
        throw new Error("No product ids provided")
    } 

    const products = await getProductsForDeleteRepository(productIds);

    const deletedProducts = await productDeleteRepository(productIds);

    if (deletedProducts.count > 0) {
        const requestedIds = new Set(productIds);

        products
            .filter((product) => requestedIds.has(product.id))
            .flatMap((product) => product.images)
            .forEach(deleteUploadedImage);
    }

    return deletedProducts;

}
