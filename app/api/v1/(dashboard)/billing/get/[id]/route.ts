import { getInvoiceByIdController } from "@/app/api/controller/(dashboard)/billing/get/controller.getBillingById";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const { id } = await params;

  return await getInvoiceByIdController(id);
}