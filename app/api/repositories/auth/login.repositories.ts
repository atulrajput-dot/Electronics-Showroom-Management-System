import { prisma } from "@/app/lib/prisma";


export const loginRepository = async (
    email: string
) => {

    return await prisma.user.findUnique({
        where: {
            email,
        },
    });
};