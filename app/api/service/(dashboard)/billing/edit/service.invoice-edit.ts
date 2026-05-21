import { invoiceEditRepo } from '@/app/api/repositories/(dashboard)/billing/edit/repositories.invoice-edit';

export const invoiceEditService = async (
  invoiceId: string,
  data: any
) => {
  return await invoiceEditRepo(invoiceId, data);
};
