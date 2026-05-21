import { getInvoiceByIdService } from "@/app/api/service/(dashboard)/billing/get/service.getInvoiceById";

export const getInvoiceByIdController = async (
  id: string
) => {

  try {

    if (!id) {
      throw new Error("Invoice id is required");
    }

    const invoice = await getInvoiceByIdService(id);

    return Response.json(invoice, {
      status: 200,
    });

  } catch (error) {

    return Response.json(
      {
        error: (error as Error).message,
      },
      {
        status: 500,
      }
    );

  }

};