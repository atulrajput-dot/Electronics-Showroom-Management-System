import { prisma } from "@/app/lib/prisma";



export const searchCustomersRepository =
    async (phone: string) => {

        const customers =
            await prisma.customer.findMany({
                where: {
                    phone: {
                        contains: phone,
                        mode: 'insensitive',
                    },
                },

                take: 10,

                orderBy: {
                    createdAt: 'desc',
                },

                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                    address: true,
                },
            });

        return customers;
    };