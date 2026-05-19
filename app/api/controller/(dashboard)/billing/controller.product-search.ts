import { searchProductsService } from "@/app/api/service/(dashboard)/billing/service.product-search";
import { NextRequest, NextResponse } from "next/server";

export const searchProductsController =
  async (req: NextRequest) => {
    try {

      const search =
        req.nextUrl.searchParams.get(
          'search'
        );

      if (!search) {
        return NextResponse.json(
          [],
          { status: 200 }
        );
      }

      const products =
        await searchProductsService(
          search
        );

      return NextResponse.json(
        products
      );

    } catch (error) {

      return NextResponse.json(
        {
          success: false,
          message:
            'Internal server error',
        },
        { status: 500 }
      );
    }
  };