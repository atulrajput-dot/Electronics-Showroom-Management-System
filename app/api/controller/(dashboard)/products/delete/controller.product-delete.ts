import { productDeleteService } from "@/app/api/service/(dashboard)/products/delete/service.product-delete";
export  const productDeleteController = async (request: Request) => {

    try {
        const { productIds } = await request.json();

        const deletedProducts = await productDeleteService(productIds);

        return new Response(JSON.stringify(deletedProducts), { status: 200 });
    } catch {
        return new Response(JSON.stringify({ error: "Failed to delete products" }), { status: 500 });
    }
}
