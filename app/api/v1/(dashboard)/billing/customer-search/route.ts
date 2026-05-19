import { searchCustomersController } from '@/app/api/controller/(dashboard)/billing/controller.customer-search';
import { NextRequest, NextResponse } from 'next/server';



export async function GET(
  req: NextRequest
) {
  return searchCustomersController(req);
}