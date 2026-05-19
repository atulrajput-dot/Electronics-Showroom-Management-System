import { searchProductsController } from '@/app/api/controller/(dashboard)/billing/controller.product-search';
import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest
) {
  return searchProductsController(req);
}