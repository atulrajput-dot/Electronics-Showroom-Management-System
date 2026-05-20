import { invoiceCreateRepo } from '@/app/api/repositories/(dashboard)/billing/repositories.invoice-create';

export const invoiceCreateService = async (
  data: any
) => {
  return await invoiceCreateRepo(data);
};