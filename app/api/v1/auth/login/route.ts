import { loginController } from "@/app/api/controller/auth/login.controller";

export async function POST(request: Request) {
  return loginController(request);
}