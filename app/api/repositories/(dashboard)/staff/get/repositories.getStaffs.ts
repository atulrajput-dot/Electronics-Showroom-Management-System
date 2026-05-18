import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/app/lib/prisma";

export const getStaffRepositories = async (
  skip: number,
  take: number,
  where: Prisma.StaffWhereInput
) => {

  const [staff, total] = await prisma.$transaction([
    
    prisma.staff.findMany({
      where,
      skip,
      take,
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        fullName: true,
        employeeId: true,
        phone: true,
        email: true,
        designation: true,
        department: true,
        joiningDate: true,
        salary: true,
        status: true,
        createdAt: true,
      },
    }),

    prisma.staff.count({
      where,
    }),
  ]);

  return {
    staff,
    total,
    page: Math.ceil(skip / take) + 1,
    totalPages: Math.ceil(total / take),
  };
};
