import { getProductByIdService } from "@/app/api/service/(dashboard)/products/get/service.getProductById"

export const getProductByIdController = async (id: string) => {

    try {

        if (!id) throw new Error("Product id is required")


        const product = await getProductByIdService(id)

        return new Response(JSON.stringify(product), { status: 200 });

    }
    catch (error) {
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });

    }

}