import { deleteUserRepositories } from "@/app/api/repositories/(dashboard)/user/delete/repositories.deleteUsers";

export const userDeleteService =async (usersId : string[]) =>{

    if(!usersId || usersId.length ===0)
    {
         throw new Error("No users fount");
    }

    const users= await deleteUserRepositories(usersId);
     return users;

}