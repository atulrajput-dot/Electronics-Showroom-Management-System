import { invoiceEditService } from '@/app/api/service/(dashboard)/billing/edit/service.invoice-edit';

export const invoiceEditController = async (
  invoiceId: string,
  data: any
) => {
  return await invoiceEditService(invoiceId, data);
};
