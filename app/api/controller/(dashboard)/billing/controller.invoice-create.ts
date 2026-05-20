import { invoiceCreateService } from '@/app/api/service/(dashboard)/billing/service.invoice-create';

export const invoiceCreateController = async (
  data: any
) => {
  return await invoiceCreateService(data);
};