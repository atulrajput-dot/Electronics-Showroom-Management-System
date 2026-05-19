import { searchCustomersService } from '@/app/api/service/(dashboard)/billing/service.customer-serch';
import { NextRequest, NextResponse } from 'next/server';
export const searchCustomersController =
  async (req: NextRequest) => {
    try {

      const phone =
        req.nextUrl.searchParams.get(
          'phone'
        );

      if (!phone) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Phone number required',
          },
          { status: 400 }
        );
      }

      const customers =
        await searchCustomersService(
          phone
        );

      return NextResponse.json(
        customers
      );

    } catch (error) {

      console.log(error);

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