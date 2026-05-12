import { registerController } from "@/app/api/controller/auth/register.controller";

export const runtime = "nodejs";

export function POST(req: Request) {
    return registerController(req);
}
