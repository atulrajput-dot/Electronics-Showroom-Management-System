import { getBillingService } from "@/app/api/service/(dashboard)/billing/get/service.getBilling";

export const getBillingController = async (query: any) => {
  try {
    const result:any = await getBillingService(query);

    return {
      success: true,
      message: "Billing fetched successfully",
      data: result.invoices,
      pagination: result.pagination,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch billing data",
    };
  }
};