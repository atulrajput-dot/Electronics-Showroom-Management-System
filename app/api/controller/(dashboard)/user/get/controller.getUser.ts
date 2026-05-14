import { GetUsersQuery, getUsersService } from "@/app/api/service/(dashboard)/user/get/service.getUsers";

export const getUsersController = async (query: GetUsersQuery) =>{
  
    try{

        const result = await getUsersService(query);

         return {
      success: true,
      message: "Users fetched successfully",
      data: result.users,
      pagination: result.pagination,
    };
        

    }
    catch
    {
         return {
      success: false,
      message: "Failed to fetch users",
    };

    }
}
