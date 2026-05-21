import { prisma } from "@/app/lib/prisma";
import { Gender, Prisma, StaffStatus } from "@prisma/client";



export interface StaffData {
  fullName?: string;
  employeeId?: string;
  phone?: string;
  alternatePhone?: string;
  email?: string;
  gender?: Gender;
  designation?: string;
  department?: string;
  joiningDate?: Date;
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

export const staffUpdatedRepository = async (
  id: string,
  data: StaffData
) => {
  return prisma.staff.update({
    where: { id },
    data: data as Prisma.StaffUpdateInput,
  });
};
