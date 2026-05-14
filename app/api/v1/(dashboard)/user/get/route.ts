import { getUsersController } from "@/app/api/controller/(dashboard)/user/get/controller.getUser";
import { NextResponse } from "next/server";

export async function GET(req: Request) {

    try {
        const { searchParams } = new URL(req.url);

        const query = {
            page: searchParams.get("page"),
            limit: searchParams.get("limit"),
            search: searchParams.get("search"),
            role: searchParams.get("role"),
            isVerified: searchParams.get("isVerified"),
        };

        const result = await getUsersController(query);

        return NextResponse.json(result, { status: 200 });

    }
    catch {
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
            },
            { status: 500 }
        );
    }

}
