import { getProductsRepo } from "@/app/api/repositories/(dashboard)/products/get/repositories.product-get";


export const getProductsService = async (query: any) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);

  const skip = (page - 1) * limit;
  const take = limit;

  const search = query.search || "";
  const category = query.category;
  const status = query.status;

  const where: any = {};

  
  if (search) {
    where.name = {
      contains: search,
      mode: "insensitive",
    };
  }


  if (category) {
    where.category = category;
  }

 
  if (status) {
    where.status = status;
  }

  const { products, total } = await getProductsRepo(skip, take, where);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};