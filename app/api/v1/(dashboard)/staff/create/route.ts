import { createStaffController } from "@/app/api/controller/(dashboard)/staff/create/controller.staffCreate";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  return createStaffController(req);
}