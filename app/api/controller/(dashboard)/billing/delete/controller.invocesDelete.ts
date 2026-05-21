import { invoiceDelete } from "@/app/api/service/(dashboard)/billing/delete/service.deleteInvoice";

export const deleteInvoiceController = async (
  request: Request
) => {
  try {
    const body = await request.json();

    const { billingIds } = body;

    if (
      !billingIds ||
      !Array.isArray(billingIds)
    ) {
      return Response.json(
        {
          success: false,
          message: "Invalid invoice ids",
        },
        {
          status: 400,
        }
      );
    }

    const deletedInvoice =
      await invoiceDelete(billingIds);

    return Response.json(
      {
        success: true,
        message: "Invoices deleted successfully",
        data: deletedInvoice,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.log("DELETE INVOICE ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to delete invoices",
      },
      {
        status: 500,
      }
    );
  }
};