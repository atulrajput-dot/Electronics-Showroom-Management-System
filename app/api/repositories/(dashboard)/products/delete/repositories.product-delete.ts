import { prisma } from "@/app/lib/prisma"


export const getProductsForDeleteRepository = async (productIds: string[]) => {
    return prisma.product.findMany({
        where: {
            id: {
                in: productIds
            }
        },
        select: {
            id: true,
            images: true
        }
    })
}

export const productDeleteRepository =async (productIds: string[])=>{


    return prisma.product.deleteMany({
        where: {
            id: {
                in: productIds
            }
        }
    })  

}
