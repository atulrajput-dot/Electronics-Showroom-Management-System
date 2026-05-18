import { staffDeleteController } from "@/app/api/controller/(dashboard)/staff/delete/contoller.staff-delete";

export function DELETE(request: Request) {

    return staffDeleteController(request);

}