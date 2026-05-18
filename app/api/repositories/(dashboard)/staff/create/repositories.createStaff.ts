import prisma from "@/app/lib/prisma";

import {
  Gender,
  StaffStatus
} from "@/app/generated/prisma/enums";

interface Staff {
  fullName: string;
  employeeId: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  password: string;
  gender?: Gender;
  designation: string;
  department?: string;
  joiningDate: string;
  salary?: number;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  profileImage?: string;
  status?: StaffStatus;
}

export const createStaffRepo =
async (data: Staff) => {

  return prisma.staff.create({
    data: {
      ...data,

      joiningDate: new Date(
        data.joiningDate
      ),
    },
  });

};
