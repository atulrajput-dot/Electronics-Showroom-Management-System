import { prisma } from "@/app/lib/prisma";

export const getStaffForDelete = async (staffIds: string[]) => {

    return prisma.staff.findMany(
        {
            where: {
                id: {
                    in: staffIds
                }
            },
            select: {
                id: true,
                profileImage: true
            }
        }
    );

}
export const staffDeleteRepo = async (staffIds: string[]) => {

    return prisma.staff.deleteMany({
        where: {
            id: {
                in: staffIds
            }
        }
    });

}