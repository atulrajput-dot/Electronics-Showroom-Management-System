import { prisma } from "@/app/lib/prisma";



interface RegisterUserData {
    name: string;
    email: string;
    phone: string;
    password: string;
}

export const registerRepository = async (
    userData: RegisterUserData
) => {

    const existingUser = await prisma.user.findUnique({
        where: {
            email: userData.email,
        },
    });

    if (existingUser) {
        throw new Error("User with this email already exists");
    }

    return prisma.user.create({
        data: {
            email: userData.email,
            password: userData.password,
            name: userData.name,
            phone: userData.phone,
        },
    });
};
