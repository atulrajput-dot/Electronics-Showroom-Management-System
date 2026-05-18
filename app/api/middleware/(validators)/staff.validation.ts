import { z } from "zod";

const optionalText = z
  .preprocess(
    (value) => {
      if (value === null || value === undefined) return undefined;
      if (typeof value === "string" && value.trim() === "") return undefined;
      return value;
    },
    z.string().trim().optional()
  );

const optionalNumber = z.preprocess(
  (value) => {
    if (value === null || value === undefined || value === "") return undefined;
    return Number(value);
  },
  z
    .number()
    .min(0, "Salary must be greater than or equal to 0")
    .optional()
);

const staffBaseSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .min(3, "Full name must be at least 3 characters"),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(/^[0-9]{10}$/, "Invalid mobile number"),

  alternatePhone: optionalText.refine(
    (val) => !val || /^[0-9]{10}$/.test(val),
    "Invalid alternate phone number"
  ),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .email("Invalid email address"),

  gender: z.enum([
    "MALE",
    "FEMALE",
    "OTHER",
  ]).optional(),

  designation: z
    .string()
    .trim()
    .min(1, "Designation is required"),

  department: optionalText,

  joiningDate: z
    .string()
    .min(1, "Joining date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid joining date"),

  salary: optionalNumber,

  address: optionalText,

  city: optionalText,

  state: optionalText,

  pincode: optionalText
    .refine(
      (val) => !val || /^[0-9]{6}$/.test(val),
      "Pincode must be 6 digits"
    ),

  aadhaarNumber: optionalText
    .refine(
      (val) => !val || /^[0-9]{12}$/.test(val),
      "Aadhaar number must be 12 digits"
    ),

  panNumber: optionalText
    .transform((value) => value?.toUpperCase())
    .refine(
      (val) => !val || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val),
      "Invalid PAN number format (e.g., ABCDE1234F)"
    ),

  profileImage: optionalText,

  status: z.enum([
    "ACTIVE",
    "INACTIVE",
  ]).optional(),
});

export const createStaffSchema = staffBaseSchema.extend({
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const updateStaffSchema = staffBaseSchema;
