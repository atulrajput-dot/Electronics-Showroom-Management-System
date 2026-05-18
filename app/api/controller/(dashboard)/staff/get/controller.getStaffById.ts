import { getStaffByIdService } from "@/app/api/service/(dashboard)/staff/get/service.getStaffById";

export const getStaffByIdController =async (id: string) =>{

    try
    {
        if(!id)throw new Error("Staff id is required");

        const staff = await getStaffByIdService(id);
        return new Response(JSON.stringify(staff), { status: 200 });

    }
    catch(error)
    {
         return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
}