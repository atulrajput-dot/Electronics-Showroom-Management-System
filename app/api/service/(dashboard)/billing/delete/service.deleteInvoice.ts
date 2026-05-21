import { deleteInvoiceRepo } from "@/app/api/repositories/(dashboard)/billing/delete/repositories.deleteInvoice";

export const invoiceDelete = async (
  invoiceIds: string[]
) => {
  if (!invoiceIds || invoiceIds.length === 0) {
    throw new Error("No invoice ids provided");
  }

  const deletedInvoices =
    await deleteInvoiceRepo(invoiceIds);

  return deletedInvoices;
};