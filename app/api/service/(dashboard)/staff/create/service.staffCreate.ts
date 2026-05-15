import bcrypt from "bcrypt";
import prisma from "@/app/lib/prisma";
import { createStaffRepo } from "@/app/api/repositories/(dashboard)/staff/create/repositories.createStaff";
import {
  Gender,
  StaffStatus,
} from "@/app/generated/prisma/enums";

interface Staff {
  fullName: string;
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

const generateEmployeeId =
async () => {

  const lastStaff =
    await prisma.staff.findFirst({
      orderBy: {
        createdAt: "desc",
      },
    });

  if (!lastStaff) {
    return "EMP001";
  }

  const lastNumber = parseInt(
    lastStaff.employeeId.replace(
      "EMP",
      ""
    )
  );

  const nextNumber =
    lastNumber + 1;

  return `EMP${String(nextNumber)
    .padStart(3, "0")}`;
};

export const createStaffService =
async (data: Staff) => {


  const existingStaff =
    await prisma.staff.findFirst({
      where: {
        OR: [
          {
            email: data.email,
          },

          {
            phone: data.phone,
          },

          {
            aadhaarNumber:
              data.aadhaarNumber,
          },

          {
            panNumber:
              data.panNumber,
          },
        ],
      },
    });

  if (existingStaff) {

    throw new Error(
      "Staff already exists"
    );
  }


  const employeeId =
    await generateEmployeeId();

  const hashedPassword =
    await bcrypt.hash(
      data.password,
      10
    );


  return createStaffRepo({
    ...data,

    employeeId,

    password:
      hashedPassword,
  });
};