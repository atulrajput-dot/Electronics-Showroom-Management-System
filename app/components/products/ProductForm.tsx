"use client";

import RichTextEditor from "@/app/components/editor/RichTextEditor";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ProductFormProps {
    mode: "create" | "edit";

    initialData?: {
        id?: string;
        name: string;
        brand: string;
        category: string;
        price: number;
        stock: number;
        description: string;
        status: string;
        images: string[];
    };
}

export default function ProductForm({
    mode,
    initialData,
}: ProductFormProps) {

    const router = useRouter();

    const [loading, setLoading] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});

    const [toast, setToast] = useState<{
        message: string;
        type: "success" | "error";
    } | null>(null);

    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        brand: initialData?.brand || "",
        category: initialData?.category || "",
        price: initialData?.price?.toString() || "",
        stock: initialData?.stock?.toString() || "",
        description: initialData?.description || "",
        status: initialData?.status || "active",
    });

    const [images, setImages] = useState<File[]>([]);

    const [existingImages, setExistingImages] = useState<string[]>(
        initialData?.images || []
    );

    const [imagePreviews, setImagePreviews] = useState<string[]>(
        initialData?.images || []
    );

    const showToast = (
        message: string,
        type: "success" | "error"
    ) => {

        setToast({ message, type });

        setTimeout(() => {
            setToast(null);
        }, 4000);
    };

    const validateForm = () => {

        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Product name is required";
        }

        if (!formData.brand.trim()) {
            newErrors.brand = "Brand is required";
        }

        if (!formData.category.trim()) {
            newErrors.category = "Category is required";
        }

        if (!formData.price || Number(formData.price) <= 0) {
            newErrors.price = "Price must be greater than 0";
        }

        if (!formData.stock || Number(formData.stock) < 0) {
            newErrors.stock = "Stock cannot be negative";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement |
            HTMLTextAreaElement |
            HTMLSelectElement
        >
    ) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: "",
            });
        }
    };

    const handleImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const files = Array.from(e.target.files || []);

        const previews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setImages((prev) => [...prev, ...files]);

        setImagePreviews((prev) => [
            ...prev,
            ...previews,
        ]);
    };

    const removeImage = (index: number) => {

        setImagePreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );

        if (index < existingImages.length) {
            setExistingImages((prev) =>
                prev.filter((_, i) => i !== index)
            );
        } else {
            const newImageIndex = index - existingImages.length;

            setImages((prev) =>
                prev.filter((_, i) => i !== newImageIndex)
            );
        }
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        if (!validateForm()) {

            showToast(
                "Please fix validation errors",
                "error"
            );

            return;
        }

        try {

            setLoading(true);

            const formDataToSend = new FormData();

            Object.entries(formData).forEach(
                ([key, value]) => {
                    formDataToSend.append(key, value);
                }
            );

            images.forEach((image) => {
                formDataToSend.append("images", image);
            });

            existingImages.forEach((image) => {
                formDataToSend.append("existingImages", image);
            });

            const url =
                mode === "create"
                    ? "/api/v1/products/create"
                    : `/api/v1/products/edit/${initialData?.id}`;

            const method =
                mode === "create"
                    ? "POST"
                    : "PATCH";

            const response = await fetch(url, {
                method,
                body: formDataToSend,
            });

            const data = await response.json();

            if (response.ok) {

                showToast(
                    mode === "create"
                        ? "Product created successfully"
                        : "Product updated successfully",
                    "success"
                );

                setTimeout(() => {
                    router.push("/products");
                    router.refresh();
                }, 1500);

            } else {

                showToast(
                    data.message || "Something went wrong",
                    "error"
                );
            }

        } catch (error) {

            console.log(error);

            showToast(
                "Network error",
                "error"
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <div className="relative">

            {toast && (
                <div
                    className={`
                        fixed top-5 right-5 z-50
                        px-5 py-3 rounded-xl shadow-lg
                        text-white font-medium
                        ${toast.type === "success"
                            ? "bg-green-500"
                            : "bg-red-500"}
                    `}
                >
                    {toast.message}
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">

                <div className="mb-8">

                    <h1 className="text-3xl font-bold text-slate-800">

                        {mode === "create"
                            ? "Create Product"
                            : "Edit Product"}

                    </h1>

                    <p className="text-slate-500 mt-2">

                        {mode === "create"
                            ? "Add new product to your store"
                            : "Update your existing product"}

                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Product Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                className={`
                                    w-full bg-white text-slate-900
                                    border rounded-xl px-4 py-3
                                    outline-none transition-all
                                    focus:ring-2 focus:ring-blue-500
                                    ${errors.name
                                        ? "border-red-500"
                                        : "border-slate-300"}
                                `}
                            />

                            {errors.name && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Brand
                            </label>

                            <input
                                type="text"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="Enter brand name"
                                className={`
                                    w-full bg-white text-slate-900
                                    border rounded-xl px-4 py-3
                                    outline-none transition-all
                                    focus:ring-2 focus:ring-blue-500
                                    ${errors.brand
                                        ? "border-red-500"
                                        : "border-slate-300"}
                                `}
                            />

                            {errors.brand && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.brand}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Category
                            </label>

                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                placeholder="Enter category"
                                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Price
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Enter price"
                                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Stock
                            </label>

                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="Enter stock"
                                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-slate-700">
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="active">
                                    Active
                                </option>

                                <option value="inactive">
                                    Inactive
                                </option>

                                <option value="draft">
                                    Draft
                                </option>
                            </select>
                        </div>
                    </div>

                    <div>

                        <label className="block mb-2 text-sm font-semibold text-slate-700">
                            Description
                        </label>

                        <div className="bg-white text-slate-900">
                            <RichTextEditor
                                value={formData.description}
                                onChange={(value) =>
                                    setFormData({
                                        ...formData,
                                        description: value,
                                    })
                                }
                            />
                        </div>
                    </div>

                    <div>

                        <label className="block mb-3 text-sm font-semibold text-slate-700">
                            Product Images
                        </label>

                        <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:border-blue-500 bg-slate-50 transition">

                            <div className="text-center">

                                <p className="text-slate-700 font-medium">
                                    Click to upload images
                                </p>

                                <p className="text-sm text-slate-500 mt-1">
                                    PNG, JPG, WEBP
                                </p>
                            </div>

                            <input
                                type="file"
                                multiple
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                        </label>

                        {imagePreviews.length > 0 && (

                            <div className="flex flex-wrap gap-4 mt-5">

                                {imagePreviews.map(
                                    (preview, index) => (

                                        <div
                                            key={index}
                                            className="relative"
                                        >

                                            <div className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-300">

                                                <Image
                                                    src={preview}
                                                    alt="Preview"
                                                    fill
                                                    sizes="112px"
                                                    className="object-cover"
                                                />

                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeImage(index)
                                                }
                                                className="
                                                    absolute -top-2 -right-2
                                                    bg-red-500 hover:bg-red-600
                                                    text-white rounded-full
                                                    w-6 h-6 flex items-center justify-center
                                                    shadow-md
                                                "
                                            >
                                                ×
                                            </button>

                                        </div>
                                    )
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">

                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                bg-blue-600 hover:bg-blue-700
                                text-white font-medium
                                px-6 py-3 rounded-xl
                                transition-all
                                disabled:opacity-50
                            "
                        >

                            {loading
                                ? "Loading..."
                                : mode === "create"
                                    ? "Create Product"
                                    : "Update Product"}

                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
