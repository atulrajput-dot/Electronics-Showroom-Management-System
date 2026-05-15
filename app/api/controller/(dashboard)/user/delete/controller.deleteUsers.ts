import { userDeleteService } from "@/app/api/service/(dashboard)/user/delete/servicr.deleteUsers";

export const usersDeleteController = async (request: Request) => {

    try {

        const { userIds } = await request.json();
        const deleteUser = await userDeleteService(userIds);

        return Response.json(
            {
                success: true,
                message: "Users deleted successfully",
                data: deleteUser,
            },
            { status: 200 }
        );

    }
    catch (error) {
        return new Response(JSON.stringify({ error: "Failed to delete products" }), { status: 500 });
    }
}