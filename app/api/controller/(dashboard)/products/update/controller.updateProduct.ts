
import { productUpdateService } from "@/app/api/service/(dashboard)/products/update/service.updateProduct";
import { Prisma } from "@/app/generated/prisma/client";

export const productUpdateController = async (
  id: string,
  data: any
) => {
 
  try {

    const updatedProduct = await productUpdateService(id, data);

    return Response.json(
      {
        success: true,
        message: "Product updated successfully",
        data: updatedProduct,
      },
      {
        status: 200,
      }
    );

  } catch (error: any) {

    console.error("PRODUCT_UPDATE_ERROR:", error);


    if (error.status) {
      return Response.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: error.status,
        }
      );
    }

   
    if (error instanceof Prisma.PrismaClientKnownRequestError) {

      return Response.json(
        {
          success: false,
          message: "Database error occurred",
        },
        {
          status: 500,
        }
      );
    }


    return Response.json(
      {
        success: false,
        message: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
};