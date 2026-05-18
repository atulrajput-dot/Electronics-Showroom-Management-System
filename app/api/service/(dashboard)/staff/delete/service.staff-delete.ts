import path from "path";
import fs from "fs";

import {
    getStaffForDelete,
    staffDeleteRepo,
} from "@/app/api/repositories/(dashboard)/staff/delete/repositories.staffDelete";

const deleteUploadImage = async (imageUrl: string) => {
    if (!imageUrl.startsWith("/uploads")) return;

    const uploadDir = path.join(process.cwd(), "public/uploads");
    const imagePath = path.join(process.cwd(), "public", imageUrl);

    const normalizedUploadDir = path.normalize(uploadDir);
    const normalizedImagePath = path.normalize(imagePath);


    if (!normalizedImagePath.startsWith(normalizedUploadDir)) {
        return;
    }

    try {
        if (fs.existsSync(normalizedImagePath)) {
            fs.unlinkSync(normalizedImagePath);
        }
    } catch (error) {
        console.warn("Failed to delete staff image:", imageUrl, error);
    }
};

export const staffDeleteService = async (staffIds: string[]) => {
    if (!staffIds || staffIds.length === 0) {
        throw new Error("No staff ids provided");
    }


    const staffs = await getStaffForDelete(staffIds);

    const deletedStaffs = await staffDeleteRepo(staffIds);

    if (deletedStaffs.count > 0) {
        const requestedIds = new Set(staffIds);

        const imagesToDelete = staffs
            .filter((staff) => requestedIds.has(staff.id))
            .flatMap((staff) => staff.profileImage || []);

        for (const image of imagesToDelete) {
            await deleteUploadImage(image);
        }
    }

    return deletedStaffs;
};