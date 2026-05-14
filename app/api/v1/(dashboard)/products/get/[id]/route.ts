import { getProductByIdController } from "@/app/api/controller/(dashboard)/products/get/controller.getProductById";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {

    const {id} = await params;

    return await getProductByIdController(id);

}