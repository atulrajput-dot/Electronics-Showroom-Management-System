import bcrypt from "bcrypt";
import { loginRepository } from "../../repositories/auth/login.repositories";

import { generateAccessToken } from "../../utils/generateAccessToken";
import { generateRefreshToken } from "../../utils/generateRefreshToken";
import { prisma } from "@/app/lib/prisma";


interface LoginData {
  email: string;
  password: string;
}

export const loginService = async (data: LoginData) => {

    const { email, password } = data;

    if (!email || !password) {
        return {
            success: false,
            status: 400,
            message: "Email and password are required",
        };
    }


    const user = await loginRepository(email);

    if (!user) {
        return {
            success: false,
            status: 404,
            message: "User not found",
        };
    }


    const isPasswordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordMatch) {
        return {
            success: false,
            status: 401,
            message: "Invalid credentials",
        };
    }


    const accessToken = generateAccessToken(
        user.id,
        user.email,
        user.role
    );

    const refreshToken = generateRefreshToken(
        user.id
    );


    await prisma.session.create({
        data: {
            userId: user.id,
            refreshToken,
            expiresAt: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
            ),
        },
    });

    return {
        success: true,
        status: 200,
        message: "Login successful",

        accessToken,
        refreshToken,

        user: {
            id: user.id,
            username: user.name,
            email: user.email,
            role: user.role,
        },
    };
};