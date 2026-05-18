import { staffUpdateController } from "@/app/api/controller/(dashboard)/staff/update/controller.staffUpdate";
import { NextRequest } from "next/server";


export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();

    const { id } = await context.params;

    return await staffUpdateController(id, body);
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Invalid request",
      },
      {
        status: 400,
      }
    );
  }
}