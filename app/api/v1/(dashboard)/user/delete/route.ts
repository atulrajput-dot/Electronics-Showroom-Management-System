import { usersDeleteController } from "@/app/api/controller/(dashboard)/user/delete/controller.deleteUsers";

export async function DELETE(request: Request) {
    return usersDeleteController(request);
}