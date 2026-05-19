import { searchCustomersRepository } from "@/app/api/repositories/(dashboard)/billing/repositories.customer-search";


export const searchCustomersService =
  async (phone: string) => {

    const customers =
      await searchCustomersRepository(
        phone
      );

    return customers;
  };