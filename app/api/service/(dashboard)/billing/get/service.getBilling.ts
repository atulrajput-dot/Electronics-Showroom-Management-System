import { getBillingRepositories } from "@/app/api/repositories/(dashboard)/billing/get/repositories.getBilling";


export interface GetBillingQuery {
  page?: string | null;
  limit?: string | null;
  search?: string | null;
  status?: string | null;
}

export const getBillingService = async (
  query: GetBillingQuery
) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);

  return await getBillingRepositories({
    page,
    limit,
    search: query.search || "",
    status: query.status || "",
  });
};