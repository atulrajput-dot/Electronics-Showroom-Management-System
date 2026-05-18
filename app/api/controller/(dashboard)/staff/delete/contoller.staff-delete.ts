import { staffDeleteService } from "@/app/api/service/(dashboard)/staff/delete/service.staff-delete";

export const staffDeleteController = async(request :Request) =>{

    try{
        const { staffIds }= await request.json();

        console.log(staffIds);

        const deletedStaff = await staffDeleteService(staffIds);
        return new Response(JSON.stringify(deletedStaff),{status:200});
    }
    catch(error)
    {
        console.log(error);
         return new Response(JSON.stringify({erro:"Failed to delete Staff"}),{status:500});
    }

}