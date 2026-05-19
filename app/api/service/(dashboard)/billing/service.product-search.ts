import { searchProductsRepository } from "@/app/api/repositories/(dashboard)/billing/repositories.product-search";

export const searchProductsService =
  async (search: string) => {

    return await searchProductsRepository(
      search
    );
  };