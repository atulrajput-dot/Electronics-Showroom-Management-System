import { getProductByIdRepository } from "@/app/api/repositories/(dashboard)/products/get/repositories.getProductById"

export const getProductByIdService = async (id: string) => {

    if (!id) throw new Error("Product id is required")


    const product = await getProductByIdRepository(id)

    if (!product) throw new Error("Product not found")

    return product
}