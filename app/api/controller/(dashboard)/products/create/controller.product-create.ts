// app/api/controller/(dashboard)/products/create/controller.product-create.ts

import { validateProduct } from "@/app/api/middleware/(validators)/product.validator";
import { createProductService } from "@/app/api/service/(dashboard)/products/create/service.product-create";
import { AppError } from "@/app/lib/errors";
import { NextResponse } from "next/server";

export const createProductController = async (request: Request) => {
  try {

    const formData = await request.formData();
    

    const productData = {
      name: formData.get('name'),
      brand: formData.get('brand'),
      category: formData.get('category'),
      price: formData.get('price') ? parseFloat(formData.get('price') as string) : undefined,
      stock: formData.get('stock') ? parseInt(formData.get('stock') as string) : undefined,
      description: formData.get('description'),
      status: formData.get('status'),
    };


    const imageFiles = formData.getAll('images') as File[];


    const result = validateProduct(productData);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.flatten(),
        },
        { status: 400 }
      );
    }

   
    const product = await createProductService({
      ...result.data,
      imageFiles: imageFiles,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
    
  } catch (error) {
    console.error('Product creation error:', error);
    
    return NextResponse.json(
      {
        success: false,
        message: error instanceof AppError ? error.message : "Internal server error",
      },
      { status: error instanceof AppError ? error.statusCode : 500 }
    );
  }
};