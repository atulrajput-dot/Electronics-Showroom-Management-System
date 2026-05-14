import { productUpdateController } from "@/app/api/controller/(dashboard)/products/update/controller.updateProduct";
import { getProductByIdController } from "@/app/api/controller/(dashboard)/products/get/controller.getProductById";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const { id } = await params;

  const response = await getProductByIdController(id);
  const product = await response.json();

  if (!response.ok) {
    return Response.json(product, {
      status: response.status,
    });
  }

  return Response.json({
    success: true,
    product,
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await params;

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      const body = {
        name: formData.get("name"),
        brand: formData.get("brand"),
        category: formData.get("category"),
        price: formData.get("price")
          ? parseFloat(formData.get("price") as string)
          : undefined,
        stock: formData.get("stock")
          ? parseInt(formData.get("stock") as string, 10)
          : undefined,
        description: formData.get("description") || "",
        status: formData.get("status") || "active",
        existingImages: formData.getAll("existingImages") as string[],
        imageFiles: formData.getAll("images") as File[],
      };

      return await productUpdateController(id, body);
    }

    const body = await request.json();

    return await productUpdateController(id, body);

  } catch {

    return Response.json(
      {
        success: false,
        message: "Invalid request body",
      },
      {
        status: 400,
      }
    );
  }
}
