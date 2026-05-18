import { staffUpdatedRepository } from "@/app/api/repositories/(dashboard)/staff/edit/repositories.updateStaff"
import { Gender, StaffStatus } from "@/app/generated/prisma/enums";
import prisma from "@/app/lib/prisma";

export interface StaffData {
  fullName?: string;
  employeeId?: string;
  phone?: string;
  alternatePhone?: string;
  email?: string;
  gender?: Gender;
  designation?: string;
  department?: string;
  joiningDate?: Date | string;
  salary?: number;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  password?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  profileImage?: string;
  status?: StaffStatus;
}

export const updatedStaffService = async (id: string, data: StaffData) => {

    if (!id) {
        throw { status: 400, message: "Staff id is required" }
    }

    if (!data) {
        throw { status: 404, message: "Data is not exist" }
    }

    const existingStaff = await prisma.staff.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!existingStaff) {
        throw { status: 404, message: "Staff not found" }
    }

    if (data.email) {
        const duplicateStaff = await prisma.staff.findFirst({
            where: {
                id: { not: id },
                email: data.email,
            },
            select: { id: true },
        });

        if (duplicateStaff) {
            throw { status: 409, message: "Another staff member already uses this email" }
        }
    }

    // Remove undefined values to prevent overwriting with null in Prisma
    const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([key, value]) =>
            value !== undefined && key !== "employeeId" && key !== "password"
        )
    );

    // Convert joiningDate string to Date if provided
    if (typeof cleanedData.joiningDate === 'string') {
        cleanedData.joiningDate = new Date(cleanedData.joiningDate);
    }

    return await staffUpdatedRepository(id, cleanedData);

}
