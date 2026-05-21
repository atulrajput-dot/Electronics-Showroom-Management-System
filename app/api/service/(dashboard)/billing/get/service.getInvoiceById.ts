import { getInvoiceByIdRepo } from "@/app/api/repositories/(dashboard)/billing/get/repositories.getInvoiceById";

export const getInvoiceByIdService = async (
  id: string
) => {

  if (!id) {
    throw new Error("Invoice id is required");
  }

  const invoice = await getInvoiceByIdRepo(id);

  if (!invoice) {
    throw new Error("Invoice not found");
  }

  return invoice;
};