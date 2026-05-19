import { prisma } from "@/app/lib/prisma"


export const getProductByIdRepository = async (id: string) =>{

    return prisma.product.findUnique({
        where: {
            id
        }
    })  
}