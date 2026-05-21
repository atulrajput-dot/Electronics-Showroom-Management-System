import { deleteInvoiceController } from "@/app/api/controller/(dashboard)/billing/delete/controller.invocesDelete";

export async function DELETE(
  request: Request
) {
  return deleteInvoiceController(request);
}