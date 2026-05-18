import StaffForm from "@/app/components/staff/StaffForm";
import { getStaffByIdService } from "@/app/api/service/(dashboard)/staff/get/service.getStaffById";

interface Employee {
  id?: string;
  fullName: string;
  employeeId?: string;
  phone: string;
  alternatePhone?: string | null;
  email?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;
  designation: string;
  department?: string | null;
  joiningDate: string;
  salary?: number | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  aadhaarNumber?: string | null;
  panNumber?: string | null;
  profileImage?: string | null;
  status?: "ACTIVE" | "INACTIVE";
}

export default async function StaffEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let staff: Employee;
  try {
    const staffRecord = await getStaffByIdService(id);
    staff = {
      ...staffRecord,
      joiningDate: staffRecord.joiningDate.toISOString(),
    };
  } catch {
    return <div>Employee not found</div>;
  }

  return (
    <StaffForm
      mode="edit"
      initialData={staff}
    />
  );
}
