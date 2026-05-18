"use client"

import React, { useState } from 'react';
import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface StaffFormProps {
  mode: "create" | "edit";

  initialData?: {
    id?: string;
    fullName?: string;
    employeeId?: string;
    phone?: string;
    alternatePhone?: string | null;
    email?: string | null;

    password?: string;

    gender?: string | null;
    designation?: string;
    department?: string | null;
    joiningDate?: string;
    salary?: number | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    pincode?: string | null;
    aadhaarNumber?: string | null;
    panNumber?: string | null;
    profileImage?: string | null;
    status?: string;
  };

  onSuccess?: () => void;
  onError?: (error: string) => void;
}

interface EmployeeData {
  id?: string;
  fullName: string;
  employeeId?: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  password?: string;
  gender?: string;
  designation: string;
  department?: string;
  joiningDate: string;
  salary?: number | string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  profileImage?: string;
  status?: string;
}

interface FormErrors {
    fullName?: string;
    employeeId?: string;
    phone?: string;
    alternatePhone?: string;
    email?: string;
    password?: string;
    designation?: string;
    joiningDate?: string;
    aadhaarNumber?: string;
    panNumber?: string;
    pincode?: string;
    salary?: string;
}

interface StaffSubmitData {
    fullName: string;
    phone: string;
    alternatePhone?: string;
    email: string;
    password?: string;
    gender?: string;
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
    status?: string;
}

export default function StaffForm({ mode, initialData, onSuccess, onError }: StaffFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<EmployeeData>({
        id: initialData?.id,
        fullName: initialData?.fullName || '',
        employeeId: initialData?.employeeId || '',
        phone: initialData?.phone || '',
        alternatePhone: initialData?.alternatePhone || '',
        email: initialData?.email || '',
        password: initialData?.password || '',
        gender: initialData?.gender || '',
        designation: initialData?.designation || '',
        department: initialData?.department || '',
        joiningDate: initialData?.joiningDate ? new Date(initialData.joiningDate).toISOString().split('T')[0] : '',
        salary: initialData?.salary || '',
        address: initialData?.address || '',
        city: initialData?.city || '',
        state: initialData?.state || '',
        pincode: initialData?.pincode || '',
        aadhaarNumber: initialData?.aadhaarNumber || '',
        panNumber: initialData?.panNumber || '',
        status: initialData?.status || 'ACTIVE'
    });

    const [errors, setErrors] = useState<FormErrors>({});

    const validateField = (name: string, value: string) => {
        switch (name) {
            case 'fullName':
                if (!value.trim()) return 'Full name is required';
                if (value.trim().length < 3) return 'Name must be at least 3 characters';
                return '';
            case 'phone':
                if (!value.trim()) return 'Phone number is required';
                if (!/^[0-9]{10}$/.test(value)) return 'Enter valid 10-digit mobile number';
                return '';
            case 'alternatePhone':
                if (value && !/^[0-9]{10}$/.test(value)) return 'Enter valid 10-digit alternate number';
                return '';
            case 'email':
                if (!value.trim()) return 'Email is required';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter valid email address';
                return '';
            case 'password':
                if (mode === 'create' && !value) return 'Password is required';
                if (value && value.length < 6) return 'Password must be at least 6 characters';
                return '';
            case 'designation':
                if (!value.trim()) return 'Designation is required';
                return '';
            case 'joiningDate':
                if (!value.trim()) return 'Joining date is required';
                if (Number.isNaN(Date.parse(value))) return 'Enter valid joining date';
                return '';
            case 'aadhaarNumber':
                if (value && !/^[0-9]{12}$/.test(value)) return 'Enter valid 12-digit Aadhaar number';
                return '';
            case 'panNumber':
                if (value && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) return 'Enter valid PAN number (e.g., ABCDE1234F)';
                return '';
            case 'pincode':
                if (value && !/^[0-9]{6}$/.test(value)) return 'Enter valid 6-digit pincode';
                return '';
            case 'salary':
                if (value && (isNaN(Number(value)) || Number(value) < 0)) return 'Enter valid salary amount';
                return '';
            default:
                return '';
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name } = e.target;
        const value = name === 'panNumber' ? e.target.value.toUpperCase() : e.target.value;

        if (name === 'employeeId' || (mode === 'edit' && name === 'password')) {
            return;
        }
        
        setFormData(prev => ({ ...prev, [name]: value }));

        const error = validateField(name, value);
        setErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate all fields
        const newErrors: FormErrors = {};
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key as keyof typeof formData] as string);
            if (error) newErrors[key as keyof FormErrors] = error;
        });

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setLoading(true);
            
            try {
                // Prepare data for API
                const submitData: StaffSubmitData = {
                    fullName: formData.fullName,
                    phone: formData.phone,
                    alternatePhone: formData.alternatePhone || undefined,
                    email: formData.email,
                    gender: formData.gender || undefined,
                    designation: formData.designation,
                    department: formData.department || undefined,
                    joiningDate: formData.joiningDate,
                    salary: formData.salary ? Number(formData.salary) : undefined,
                    address: formData.address || undefined,
                    city: formData.city || undefined,
                    state: formData.state || undefined,
                    pincode: formData.pincode || undefined,
                    aadhaarNumber: formData.aadhaarNumber || undefined,
                    panNumber: formData.panNumber || undefined,
                    status: formData.status,
                };

                const response = mode === "create"
                    ? await axios.post('/api/v1/staff/create', {
                        ...submitData,
                        password: formData.password,
                    })
                    : await axios.patch(`/api/v1/staff/edit/${formData.id}`, submitData);

                if (response.data.success) {
                    const successMessage = response.data.message || `Staff ${mode === "create" ? "created" : "updated"} successfully!`;
                    toast.success(successMessage);
                    if (onSuccess) {
                        onSuccess();
                    } else {
                        // Reset form on success for create mode
                        if (mode === "create") {
                            setFormData({
                                fullName: '',
                                employeeId: '',
                                phone: '',
                                alternatePhone: '',
                                email: '',
                                password: '',
                                gender: '',
                                designation: '',
                                department: '',
                                joiningDate: '',
                                salary: '',
                                address: '',
                                city: '',
                                state: '',
                                pincode: '',
                                aadhaarNumber: '',
                                panNumber: '',
                                status: 'ACTIVE'
                            });
                        } else {
                            // Redirect after successful edit
                            router.push('/staff');
                        }
                    }
                } else {
                    const errorMessage = response.data.message || "Something went wrong";
                    toast.error(errorMessage);
                    if (onError) {
                        onError(errorMessage);
                    }
                }
            } catch (error) {
                console.error("Error submitting form:", error);
                const axiosError = error as AxiosError<{ message?: string; errors?: Record<string, string[]> }>;
                const serverErrors = axiosError.response?.data?.errors;
                if (serverErrors) {
                    const nextErrors = Object.fromEntries(
                        Object.entries(serverErrors).map(([field, messages]) => [
                            field,
                            messages?.[0] || "Invalid value",
                        ])
                    ) as FormErrors;
                    setErrors(nextErrors);
                }
                const errorMessage = axiosError.response?.data?.message || "Failed to submit form. Please try again.";
                toast.error(errorMessage);
                if (onError) {
                    onError(errorMessage);
                }
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-8 px-4">
            <div className="max-w-5xl mx-auto">
                {/* Header Card */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl shadow-xl mb-8 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-500/20 rounded-xl">
                            <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-black">
                                {mode === "create" ? "Add New Staff Member" : "Edit Staff Profile"}
                            </h1>
                            <p className="text-black mt-1">
                                {mode === "create"
                                    ? "Fill in the details to add a new team member"
                                    : "Update and manage staff information"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    <form onSubmit={handleSubmit}>
                        {/* Personal Section */}
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-indigo-50 rounded-lg">
                                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">Personal Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Enter full name"
                                        className={`w-full rounded-lg border ${errors.fullName ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Enter email address"
                                        className={`w-full rounded-lg border ${errors.email ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Mobile Number <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">+91</span>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="9876543210"
                                            maxLength={10}
                                            className={`w-full rounded-lg border ${errors.phone ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                        />
                                    </div>
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Alternate Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="alternatePhone"
                                        value={formData.alternatePhone}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Optional"
                                        maxLength={10}
                                        className={`w-full rounded-lg border ${errors.alternatePhone ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.alternatePhone && <p className="text-red-500 text-xs mt-1">{errors.alternatePhone}</p>}
                                </div>

                                {mode === "create" && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Password <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="Set password"
                                            className={`w-full rounded-lg border ${errors.password ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                        />
                                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        disabled={loading}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                    >
                                        <option value="" className="text-slate-500">Select Gender</option>
                                        <option value="MALE" className="text-slate-800">Male</option>
                                        <option value="FEMALE" className="text-slate-800">Female</option>
                                        <option value="OTHER" className="text-slate-800">Other</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Professional Section */}
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-purple-50 rounded-lg">
                                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">Professional Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Designation <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="designation"
                                        value={formData.designation}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="e.g., Senior Developer"
                                        className={`w-full rounded-lg border ${errors.designation ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.designation && <p className="text-red-500 text-xs mt-1">{errors.designation}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Department
                                    </label>
                                    <input
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="e.g., Engineering"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Joining Date <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="joiningDate"
                                        value={formData.joiningDate}
                                        onChange={handleChange}
                                        disabled={loading}
                                        className={`w-full rounded-lg border ${errors.joiningDate ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.joiningDate && <p className="text-red-500 text-xs mt-1">{errors.joiningDate}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Salary (₹)
                                    </label>
                                    <input
                                        type="number"
                                        name="salary"
                                        value={formData.salary}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Enter salary"
                                        className={`w-full rounded-lg border ${errors.salary ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Status
                                    </label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        disabled={loading}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                    >
                                        <option value="ACTIVE" className="text-slate-800">Active</option>
                                        <option value="INACTIVE" className="text-slate-800">Inactive</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Address Section */}
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-emerald-50 rounded-lg">
                                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">Address Details</h2>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Street Address
                                    </label>
                                    <textarea
                                        name="address"
                                        rows={3}
                                        value={formData.address}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Enter complete address"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="Enter city"
                                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            State
                                        </label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="Enter state"
                                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Pincode
                                        </label>
                                        <input
                                            type="text"
                                            name="pincode"
                                            value={formData.pincode}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="6-digit pincode"
                                            maxLength={6}
                                            className={`w-full rounded-lg border ${errors.pincode ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                        />
                                        {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Documents Section */}
                        <div className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-amber-50 rounded-lg">
                                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">Verification Documents</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Aadhaar Number
                                    </label>
                                    <input
                                        type="text"
                                        name="aadhaarNumber"
                                        value={formData.aadhaarNumber}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="123456789012"
                                        maxLength={12}
                                        className={`w-full rounded-lg border ${errors.aadhaarNumber ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.aadhaarNumber && <p className="text-red-500 text-xs mt-1">{errors.aadhaarNumber}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        PAN Number
                                    </label>
                                    <input
                                        type="text"
                                        name="panNumber"
                                        value={formData.panNumber}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="ABCDE1234F"
                                        maxLength={10}
                                        className={`w-full rounded-lg border ${errors.panNumber ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'} px-4 py-2.5 outline-none focus:ring-2 focus:border-transparent transition-all bg-white text-slate-800 placeholder:text-slate-400 uppercase disabled:bg-slate-100 disabled:cursor-not-allowed`}
                                    />
                                    {errors.panNumber && <p className="text-red-500 text-xs mt-1">{errors.panNumber}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Footer with Submit Button */}
                        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-black rounded-lg font-medium transition-all shadow-sm hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{mode === "create" ? "Creating..." : "Updating..."}</span>
                                    </>
                                ) : (
                                    mode === "create" ? "Create Staff Member" : "Update Staff"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
