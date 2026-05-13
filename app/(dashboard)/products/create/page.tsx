"use client";
import RichTextEditor from "@/app/components/editor/RichTextEditor";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function CreateProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    category: "",
    price: "",
    stock: "",
    description: "",
    status: "active",
  });

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "Product name is required";
    if (!formData.brand.trim()) newErrors.brand = "Brand is required";
    if (!formData.category.trim()) newErrors.category = "Category is required";
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = "Price must be greater than 0";
    if (!formData.stock || parseInt(formData.stock) < 0) newErrors.stock = "Stock must be 0 or more";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024;


    for (const file of files) {
      if (!validTypes.includes(file.type)) {
        showToast(`Invalid file type: ${file.name}. Only JPG, PNG, WebP allowed`, 'error');
        return;
      }
      if (file.size > maxSize) {
        showToast(`File too large: ${file.name}. Max 5MB`, 'error');
        return;
      }
    }

    if (files.length + images.length > 5) {
      showToast("You can upload maximum 5 images", 'error');
      return;
    }

    const newPreviews = files.map(file => URL.createObjectURL(file));

    setImages([...images, ...files]);
    setImagePreviews([...imagePreviews, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);

    URL.revokeObjectURL(imagePreviews[index]);

    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast("Please fix the validation errors", 'error');
      return;
    }

    setLoading(true);

    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });

    images.forEach((image) => {
      formDataToSend.append("images", image);
    });

    try {
      const response = await fetch("/api/v1/products/create", {
        method: "POST",
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast("Product created successfully!", 'success');

        setTimeout(() => {
          router.push("/products/create");
          router.refresh();
        }, 1500);
      } else {

        if (data.errors) {
          const fieldErrors: Record<string, string> = {};
          if (data.errors.fieldErrors) {
            Object.entries(data.errors.fieldErrors).forEach(([key, value]) => {
              fieldErrors[key] = (value as string[])[0];
            });
          }
          setErrors(fieldErrors);
          showToast(data.message || "Validation failed", 'error');
        } else {
          showToast(data.message || "Failed to create product", 'error');
        }
      }
    } catch (error) {
      console.error('Error creating product:', error);
      showToast("Network error. Please try again.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.name.trim() &&
      formData.brand.trim() &&
      formData.category.trim() &&
      parseFloat(formData.price) > 0 &&
      parseInt(formData.stock) >= 0;
  };

  return (
    <div className="relative">

      {toast && (
        <div className={`fixed top-4 right-4 z-50 animate-slide-in max-w-md ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white rounded-lg shadow-lg p-4`}>
          <div className="flex items-center gap-3">
            {toast.type === 'success' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm p-5">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Create Product
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Add new product to your showroom
          </p>
        </div>


        <form onSubmit={handleSubmit} className="space-y-5">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter product name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full bg-white text-slate-900 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${errors.name ? 'border-red-500' : 'border-slate-300'
                  }`}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Brand <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="brand"
                placeholder="Enter brand name"
                value={formData.brand}
                onChange={handleChange}
                className={`w-full bg-white text-slate-900 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${errors.brand ? 'border-red-500' : 'border-slate-300'
                  }`}
              />
              {errors.brand && (
                <p className="mt-1 text-sm text-red-500">{errors.brand}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="category"
                placeholder="Enter category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full bg-white text-slate-900 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${errors.category ? 'border-red-500' : 'border-slate-300'
                  }`}
              />
              {errors.category && (
                <p className="mt-1 text-sm text-red-500">{errors.category}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="price"
                step="0.01"
                placeholder="Enter price"
                value={formData.price}
                onChange={handleChange}
                className={`w-full bg-white text-slate-900 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${errors.price ? 'border-red-500' : 'border-slate-300'
                  }`}
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-500">{errors.price}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="stock"
                placeholder="Enter stock quantity"
                value={formData.stock}
                onChange={handleChange}
                className={`w-full bg-white text-slate-900 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${errors.stock ? 'border-red-500' : 'border-slate-300'
                  }`}
              />
              {errors.stock && (
                <p className="mt-1 text-sm text-red-500">{errors.stock}</p>
              )}
            </div>


            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>


          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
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

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Product Images (Max 5)
            </label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-500 transition-colors bg-slate-50">
              <div className="text-center">
                <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <p className="text-sm text-slate-500">Click to upload images</p>
                <p className="text-xs text-slate-400 mt-1">Max 5 images, up to 5MB each (JPG, PNG, WebP)</p>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {imagePreviews.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-slate-200 hover:border-blue-500 transition-colors">
                      <Image
                        src={preview}
                        alt={`Product preview ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs transition-colors shadow-md"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>


          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !isFormValid()}
              className={`
                bg-blue-600 hover:bg-blue-700
                text-white
                px-6 py-3
                rounded-xl
                font-medium
                transition-all
                flex items-center gap-2
                ${(loading || !isFormValid()) ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}
              `}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Product...
                </>
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}