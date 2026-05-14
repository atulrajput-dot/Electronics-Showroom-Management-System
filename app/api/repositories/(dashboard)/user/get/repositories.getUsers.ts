import prisma from "@/app/lib/prisma"
import { Prisma } from "@/app/generated/prisma/client";

export const getUsersRepositories = async (
  skip: number,
  take: number,
  where: Prisma.UserWhereInput
) => {


      const [users,total] =await prisma.$transaction([
        prisma.user.findMany({
          where,
          skip,
          take,
          orderBy:{
            createdAt:"desc"
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            isVerified: true,
            profileImage: true,
            lastLogin: true,
            createdAt: true,
            updatedAt: true
          }
        }),
        prisma.user.count({where})
        ]);

        return {users,total};

};
