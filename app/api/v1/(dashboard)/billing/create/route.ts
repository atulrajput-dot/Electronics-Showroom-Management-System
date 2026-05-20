import { NextRequest, NextResponse } from 'next/server';


import { createInvoiceSchema } from '@/app/api/middleware/(validators)/invoice.validation';
import { invoiceCreateController } from '@/app/api/controller/(dashboard)/billing/controller.invoice-create';



export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const validatedData =
      createInvoiceSchema.parse(body);

    const invoice =
      await invoiceCreateController(validatedData);

    return NextResponse.json(
      {
        success: true,
        message: 'Invoice created successfully',
        data: invoice,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(error);

    if (error?.issues) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    const errorMessage = error?.message || 'Internal server error';

    return NextResponse.json(
      {
        success: false,
        message: errorMessage,
      },
      { status: 500 }
    );
  }
}