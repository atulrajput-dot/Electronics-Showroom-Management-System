import { z } from "zod";

export const createStaffSchema = z.object({
  fullName: z
    .string()
    .min(1, "Full name is required")
    .min(3, "Full name must be at least 3 characters"),

  employeeId: z
    .string()
    .optional(),

  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^[0-9]{10}$/, "Invalid mobile number"),

  alternatePhone: z
    .string()
    .refine(
      (val) => !val || /^[0-9]{10}$/.test(val),
      "Invalid alternate phone number"
    )
    .optional(),

  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address"),

  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),

  gender: z.enum([
    "MALE",
    "FEMALE",
    "OTHER",
  ]).optional(),

  designation: z
    .string()
    .min(1, "Designation is required"),

  department: z.string().optional(),

  joiningDate: z
    .string()
    .min(1, "Joining date is required"),

  salary: z.number().optional(),

  address: z.string().optional(),

  city: z.string().optional(),

  state: z.string().optional(),

  pincode: z
    .string()
    .refine(
      (val) => !val || /^[0-9]{6}$/.test(val),
      "Pincode must be 6 digits"
    )
    .optional(),

  aadhaarNumber: z
    .string()
    .refine(
      (val) => !val || /^[0-9]{12}$/.test(val),
      "Aadhaar number must be 12 digits"
    )
    .optional(),

  panNumber: z
    .string()
    .refine(
      (val) => !val || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val),
      "Invalid PAN number format (e.g., ABCDE1234F)"
    )
    .optional(),

  profileImage: z.string().optional(),

  status: z.enum([
    "ACTIVE",
    "INACTIVE",
  ]).optional(),
});
