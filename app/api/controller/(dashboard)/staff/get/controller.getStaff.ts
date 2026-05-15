import { getStaffService } from "@/app/api/service/(dashboard)/staff/get/service.getStaff"
import { success } from "zod";

export const getStaffController = async (query: any) => {

    try {
        const result = await getStaffService(query);

        return {
            success: true,
            message: "Staff fetched successfully",
            data: result.staff,
            pagination: result.pagination,
        }

    }
    catch (error) {

        return {
      success: false,
      message: "Failed to fetch products",
    };
    }

}