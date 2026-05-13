import { NextResponse } from "next/server";
import { getProductsController } from "@/app/api/controller/(dashboard)/products/get/controller.product-get";
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const query = {
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
      search: searchParams.get("search"),
      category: searchParams.get("category"),
      status: searchParams.get("status"),
    };

    const result = await getProductsController(query);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}