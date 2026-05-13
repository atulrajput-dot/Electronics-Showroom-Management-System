import { createProductController } from "@/app/api/controller/(dashboard)/products/create/controller.product-create";

export async function POST(request: Request) {
    return createProductController(request);
}