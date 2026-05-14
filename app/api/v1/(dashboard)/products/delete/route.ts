import { productDeleteController } from "@/app/api/controller/(dashboard)/products/delete/controller.product-delete";

export async function DELETE(request:Request){
    return productDeleteController(request);
}