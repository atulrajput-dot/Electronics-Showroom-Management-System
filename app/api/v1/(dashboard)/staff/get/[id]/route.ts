import { getStaffByIdController } from "@/app/api/controller/(dashboard)/staff/get/controller.getStaffById";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {

    const { id } = await params;

    return await getStaffByIdController(id);

}