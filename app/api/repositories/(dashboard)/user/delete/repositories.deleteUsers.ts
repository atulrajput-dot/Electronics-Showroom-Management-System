import { prisma } from "@/app/lib/prisma";


export const deleteUserRepositories = async (usersIds: string[]) => {

    return prisma.user.deleteMany({
        where: {
            id: {
                in: usersIds,
            },
        },
    });

};