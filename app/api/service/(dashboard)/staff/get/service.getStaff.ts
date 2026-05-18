import { getStaffRepositories } from "@/app/api/repositories/(dashboard)/staff/get/repositories.getStaffs";

import { Prisma } from "@/app/generated/prisma/client";
import { StaffStatus } from "@/app/generated/prisma/enums";

export interface GetStaffQuery {
    page?: string | null;
    limit?: string | null;
    search?: string | null;
    status?: string | null;
    department?: string | null;
}

const statuses = new Set<string>(
    Object.values(StaffStatus)
);

export const getStaffService = async (
    query: GetStaffQuery
) => {

    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    const skip = (page - 1) * limit;
    const take = limit;

    const search = query.search || "";

    const where: Prisma.StaffWhereInput = {};


    if (search) {
        where.OR = [
            {
                fullName: {
                    contains: search,
                    mode: "insensitive",
                },
            },

            {
                employeeId: {
                    contains: search,
                    mode: "insensitive",
                },
            },

            {
                email: {
                    contains: search,
                    mode: "insensitive",
                },
            },

            {
                phone: {
                    contains: search,
                    mode: "insensitive",
                },
            },

            {
                designation: {
                    contains: search,
                    mode: "insensitive",
                },
            },
        ];
    }


    if (
        query.status &&
        statuses.has(query.status)
    ) {
        where.status =
            query.status as StaffStatus;
    }

    if (query.department) {
        where.department = {
            contains: query.department,
            mode: "insensitive",
        };
    }

    const { staff, total } =
        await getStaffRepositories(
            skip,
            take,
            where
        );

    return {
        staff,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
