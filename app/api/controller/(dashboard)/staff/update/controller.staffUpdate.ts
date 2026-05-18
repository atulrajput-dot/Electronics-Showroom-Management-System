import { updatedStaffService } from "@/app/api/service/(dashboard)/staff/edit/service.updateStaff"
import { Prisma } from "@/app/generated/prisma/client";
import { updateStaffSchema } from "@/app/api/middleware/(validators)/staff.validation";

export const staffUpdateController = async (id: string, data: unknown) => {

    try {
        const validated = updateStaffSchema.safeParse(data);

        if (!validated.success) {
            const fieldErrors = validated.error.flatten().fieldErrors;
            const firstError = Object.entries(fieldErrors).find(
                ([, errors]) => errors && errors.length > 0
            );
            const message = firstError ? firstError[1]?.[0] : "Validation failed";

            return Response.json(
                {
                    success: false,
                    message,
                    errors: fieldErrors,
                },
                {
                    status: 400,
                }
            );
        }

        const updatedStaff = await updatedStaffService(id, validated.data);
        return Response.json(
            {
                success: true,
                message: "Update Successfully",
                data: updatedStaff
            },
            {
                status: 200,
            }
        );
    }
    catch (error: unknown) {

        if (
            typeof error === "object" &&
            error !== null &&
            "status" in error &&
            "message" in error
        ) {
            return Response.json(
                {
                    success: false,
                    message: String(error.message),
                },
                {
                    status: Number(error.status),
                }
            );
        }

        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                return Response.json(
                    {
                        success: false,
                        message: "Another staff member already uses this unique field",
                    },
                    {
                        status: 409,
                    }
                );
            }

            if (error.code === "P2025") {
                return Response.json(
                    {
                        success: false,
                        message: "Staff not found",
                    },
                    {
                        status: 404,
                    }
                );
            }

            return Response.json(
                {
                    success: false,
                    message: "Database error occurred",
                },
                {
                    status: 500,
                }
            );
        }

        return Response.json(
            {
                success: false,
                message: "Internal server error",
            },
            {
                status: 500,
            }
        );


    }

}
