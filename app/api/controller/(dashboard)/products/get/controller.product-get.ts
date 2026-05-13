import { getProductsService } from "@/app/api/service/(dashboard)/products/get/service.product-get";


export const getProductsController = async (query: any) => {
  try {
    const result = await getProductsService(query);

    return {
      success: true,
      message: "Products fetched successfully",
      data: result.products,
      pagination: result.pagination,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch products",
    };
  }
};