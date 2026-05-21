import { NextRequest, NextResponse } from 'next/server';
import { createInvoiceSchema } from '@/app/api/middleware/(validators)/invoice.validation';
import { invoiceEditController } from '@/app/api/controller/(dashboard)/billing/edit/controller.invoice-edit';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice ID is required',
        },
        { status: 400 }
      );
    }

    const body = await req.json();

    const validatedData = createInvoiceSchema.parse(body);

    const invoice = await invoiceEditController(id, validatedData);

    return NextResponse.json(
      {
        success: true,
        message: 'Invoice updated successfully',
        data: invoice,
      },
      { status: 200 }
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
