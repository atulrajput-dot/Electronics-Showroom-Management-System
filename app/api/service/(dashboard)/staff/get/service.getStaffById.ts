import { getStaffByIdRepository } from "@/app/api/repositories/(dashboard)/staff/get/repositories.getStaffsById";

export const getStaffByIdService = async (id:string) =>{

    if(!id) throw new Error("staff id is required");

    const staff = await getStaffByIdRepository(id);

    if(!staff)throw new Error("Staff not found");

    return staff;
}