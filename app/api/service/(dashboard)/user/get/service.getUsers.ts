import { getUsersRepositories } from "@/app/api/repositories/(dashboard)/user/get/repositories.getUsers";
import { Prisma, Role } from "@/app/generated/prisma/client";

export interface GetUsersQuery {
    page?: string | null;
    limit?: string | null;
    search?: string | null;
    role?: string | null;
    isVerified?: string | null;
}

const roles = new Set<string>(Object.values(Role));

export const getUsersService = async (query: GetUsersQuery) => {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    const skip = (page - 1) * limit;
    const take = limit;
    const search = query.search || "";
    const where: Prisma.UserWhereInput = {};

    if (search) {
        where.OR = [
            {
                name: {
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
        ];
    }

    if (query.role && roles.has(query.role)) {
        where.role = query.role as Role;
    }

    if (query.isVerified === "true" || query.isVerified === "false") {
        where.isVerified = query.isVerified === "true";
    }

    const { users, total } = await getUsersRepositories(skip, take, where);

    return {
        users,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
