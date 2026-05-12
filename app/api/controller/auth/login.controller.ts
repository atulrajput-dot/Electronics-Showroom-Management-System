import { cookies, headers } from "next/headers";
import { loginService } from "../../service/auth/login.service";
import { rateLimitMiddleware } from "../../middleware/rateLimit.middleware";


export const loginController = async (
    req: Request
) => {

    try {


        const ip =
            (await headers()).get("x-forwarded-for")
            || "unknown";


        const rateLimitResponse =
            await rateLimitMiddleware(ip);

        if (rateLimitResponse) {
            return rateLimitResponse;
        }


        const body = await req.json();


        const response = await loginService(body);

        if (!response.success) {

            return Response.json(
                {
                    success: false,
                    message: response.message,
                },
                {
                    status: response.status,
                }
            );
        }


        (await cookies()).set(
            "accessToken",
            response.accessToken!,
            {
                httpOnly: true,
                secure: true,
                sameSite: "strict",
                maxAge: 15 * 60,
                path: "/",
            }
        );


        (await cookies()).set(
            "refreshToken",
            response.refreshToken!,
            {
                httpOnly: true,
                secure: true,
                sameSite: "strict",
                maxAge: 7 * 24 * 60 * 60,
                path: "/",
            }
        );

        return Response.json(
            {
                success: true,
                message: response.message,
                user: response.user,
            },
            {
                status: 200,
            }
        );

    } catch (error) {

        console.error("LOGIN ERROR:", error);

        return Response.json(
            {
                success: false,
                message: "Internal Server Error",
            },
            {
                status: 500,
            }
        );
    }
};