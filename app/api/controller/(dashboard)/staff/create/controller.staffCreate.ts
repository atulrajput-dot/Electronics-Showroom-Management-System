import { createStaffSchema } from "@/app/api/middleware/(validators)/staff.validation";
import { createStaffService } from "@/app/api/service/(dashboard)/staff/create/service.staffCreate";
import { NextRequest, NextResponse } from "next/server";

export const createStaffController =
async (req: NextRequest) => {

  try {

    const body = await req.json();

    const validated =
      createStaffSchema.safeParse(body);

    if (!validated.success) {
      const fieldErrors = validated.error.flatten().fieldErrors;
      const firstError = Object.entries(fieldErrors).find(([_, errors]) => errors && errors.length > 0);
      const message = firstError ? firstError[1]?.[0] : "Validation failed";

      return NextResponse.json(
        {
          success: false,
          message,
          errors:
            fieldErrors,
        },
        { status: 400 }
      );
    }

    const staff =
      await createStaffService(
        validated.data
      );

    return NextResponse.json({
      success: true,
      data: staff,
      message: "Staff created successfully",
    });

  } catch (error) {
    console.error("Error creating staff:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Internal Server Error",
      },
      { status: 500 }
    );
  }
};