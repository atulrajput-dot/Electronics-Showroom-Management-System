import { prisma } from "@/app/lib/prisma"


export const getStaffByIdRepository =async (id:string) =>{

    return prisma.staff.findUnique({
        where:{
            id
        },
        select: {
            id: true,
            fullName: true,
            employeeId: true,
            phone: true,
            alternatePhone: true,
            email: true,
            gender: true,
            designation: true,
            department: true,
            joiningDate: true,
            salary: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            aadhaarNumber: true,
            panNumber: true,
            profileImage: true,
            status: true,
            createdAt: true,
            updatedAt: true,
        },
    })
}
