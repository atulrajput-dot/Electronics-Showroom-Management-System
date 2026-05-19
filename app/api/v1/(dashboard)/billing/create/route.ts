import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      invoiceId,
      customerDetails,
      products,
      paymentDetails,
      subtotal,
      totalGST,
      finalAmount,
      createdAt,
    } = body;


    if (!invoiceId || !customerDetails || !products) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }


    console.log('INVOICE SAVED:', body);

    return NextResponse.json(
      {
        success: true,
        message: 'Invoice created successfully',
        invoiceId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}