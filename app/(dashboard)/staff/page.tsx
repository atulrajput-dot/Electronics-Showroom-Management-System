"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Trash2, Users, Edit } from "lucide-react";
import DeleteConfirmationModal from "@/app/components/products/DeleteConfirmationModal";

interface StaffRecord {
  id: string;
  fullName: string;
  employeeId: string;
  phone: string;
  email: string;
  designation: string;
  department: string;
  joiningDate: string;
  salary: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  profileImage?: string | null;
}


const formatDate = (date: string | null) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const formatSalary = (salary: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(salary);
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const SkeletonRow = () => (
  <tr>
    <td className="px-4 py-3">
      <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse shrink-0" />
        <div className="space-y-1.5">
          <div className="h-3 w-28 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-3 w-36 bg-gray-200 rounded-full animate-pulse" />
        </div>
      </div>
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-24 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-28 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-24 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-20 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3 text-center">
      <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse mx-auto" />
    </td>
    <td className="px-4 py-3">
      <div className="h-3 w-20 bg-gray-200 rounded-full animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
    </td>
  </tr>
);

const STATUS_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

function StatusFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = STATUS_OPTIONS.find((o) => o.value === value) ?? STATUS_OPTIONS[0];

  return (
    <div ref={ref} className="relative shrink-0" style={{ minWidth: "148px" }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`w-full h-11 flex items-center justify-between gap-2 px-3 text-sm border rounded-xl bg-white transition-all ${
          open
            ? "border-blue-500 ring-2 ring-blue-500 text-gray-900"
            : "border-gray-200 text-gray-700 hover:border-gray-300"
        }`}
      >
        <span>{selected.label}</span>
        <svg
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.15s ease",
          }}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg py-1 overflow-hidden">
          {STATUS_OPTIONS.map((opt) => {
            const isActive = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm text-left transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {isActive && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStaff, setTotalStaff] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchStaff = useCallback(
    async (pageNumber: number, searchText: string, status: string) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: pageNumber.toString(),
          limit: "10",
          search: searchText,
        });
        if (status) params.set("status", status);

        const res = await fetch(`/api/v1/staff/get?${params.toString()}`);
        const data = await res.json();

        if (data.success) {
          setStaff(data.data || []);
          setPage(data.pagination.page);
          setTotalPages(data.pagination.totalPages || 1);
          setTotalStaff(data.pagination.total || 0);
          setSelectedStaff([]);
        } else {
          setStaff([]);
          setTotalStaff(0);
          setTotalPages(1);
          setSelectedStaff([]);
        }
      } catch {
        setStaff([]);
        setTotalStaff(0);
        setTotalPages(1);
        setSelectedStaff([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchStaff(1, debouncedSearch, statusFilter);
  }, [debouncedSearch, fetchStaff, statusFilter]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchStaff(newPage, debouncedSearch, statusFilter);
    }
  };

  const handleSelectStaff = (staffId: string) =>
    setSelectedStaff((prev) =>
      prev.includes(staffId)
        ? prev.filter((id) => id !== staffId)
        : [...prev, staffId]
    );

  const handleSelectAll = () =>
    setSelectedStaff(
      selectedStaff.length === staff.length ? [] : staff.map((s) => s.id)
    );

  const handleBulkDelete = () => {
    if (selectedStaff.length===0) return;
    setDeleteError("");
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setIsDeleteModalOpen(false);
    setDeleteError("");
  };

  const confirmBulkDelete = async () => {
    if (!selectedStaff.length || deleting) return;
    try {
      setDeleting(true);
      setDeleteError("");
      const response = await fetch("/api/v1/staff/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffIds: selectedStaff }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data?.error || data?.message || "Failed to delete selected staff"
        );
      const nextPage =
        selectedStaff.length === staff.length && page > 1 ? page - 1 : page;
      setIsDeleteModalOpen(false);
      setSelectedStaff([]);
      await fetchStaff(nextPage, debouncedSearch, statusFilter);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Failed to delete selected staff"
      );
    } finally {
      setDeleting(false);
    }
  };

  const isAllSelected = staff.length > 0 && selectedStaff.length === staff.length;
  const hasSelection = selectedStaff.length > 0;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <DeleteConfirmationModal
        open={isDeleteModalOpen}
        count={selectedStaff.length}
        loading={deleting}
        error={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={confirmBulkDelete}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage all your staff members here
          </p>
        </div>

        <Link
          href="/staff/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all inline-flex items-center gap-2"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Create Staff
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400 bg-white transition-all"
          />
        </div>

        <StatusFilter value={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* Empty State */}
      {!loading && staff.length === 0 && (
        <div className="border-2 border-dashed border-gray-200 rounded-2xl py-16 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
            <Users className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500">No staff members found</p>
          <Link
            href="/staff/create"
            className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Create your first staff member
          </Link>
        </div>
      )}

      {/* Staff Table */}
      {(loading || staff.length > 0) && (
        <>
          <div className="relative overflow-x-auto border border-gray-200 rounded-xl mt-4">
            {/* Bulk Delete Bar */}
            {hasSelection && (
              <div
                className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 bg-blue-50 border-b border-blue-200 rounded-t-xl"
                style={{ height: "49px" }}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-gray-800">
                    {selectedStaff.length} Staff Member{selectedStaff.length > 1 ? "s" : ""} Selected
                  </span>
                </div>

                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Selected
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full table-fixed min-w-[800px]">
                <colgroup>
                  <col style={{ width: "48px" }} />
                  <col style={{ width: "220px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "180px" }} />
                  <col style={{ width: "150px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "110px" }} />
                  <col style={{ width: "120px" }} />
                  <col style={{ width: "60px" }} />
                </colgroup>

                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Staff Member
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Employee ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Designation
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Salary
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Joined
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 bg-white">
                  {/* Loading Skeletons */}
                  {loading &&
                    Array.from({ length: 7 }).map((_, i) => (
                      <SkeletonRow key={i} />
                    ))}

                  {/* Staff Rows */}
                  {!loading &&
                    staff.map((member) => {
                      const selected = selectedStaff.includes(member.id);
                      return (
                        <tr
                          key={member.id}
                          className={`transition-colors ${
                            selected ? "bg-blue-50" : "hover:bg-gray-50"
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => handleSelectStaff(member.id)}
                              className="w-4 h-4 rounded border-gray-300 accent-blue-600 cursor-pointer"
                            />
                          </td>

                          {/* Staff Info */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-9 h-9 rounded-full shrink-0 overflow-hidden flex items-center justify-center text-xs font-semibold select-none"
                                style={{
                                  backgroundColor: member.profileImage
                                    ? "transparent"
                                    : "#dbeafe",
                                  color: "#1d4ed8",
                                }}
                              >
                                {member.profileImage ? (
                                  <Image
                                    src={member.profileImage}
                                    alt={member.fullName}
                                    width={36}
                                    height={36}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  getInitials(member.fullName)
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate leading-snug">
                                  {member.fullName}
                                </p>
                                <p className="text-xs text-gray-400 truncate leading-snug mt-0.5">
                                  {member.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Employee ID */}
                          <td className="px-4 py-3 text-sm text-gray-600 truncate">
                            {member.employeeId || "—"}
                          </td>

                          {/* Designation */}
                          <td className="px-4 py-3 text-sm text-gray-600 truncate">
                            {member.designation || "—"}
                          </td>

                          {/* Department */}
                          <td className="px-4 py-3 text-sm text-gray-600 truncate">
                            {member.department || "—"}
                          </td>

                          {/* Salary */}
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                            {member.salary ? formatSalary(member.salary) : "—"}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <div className="flex justify-center">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap"
                                style={
                                  member.status === "ACTIVE"
                                    ? { backgroundColor: "#f0fdf4", color: "#15803d" }
                                    : { backgroundColor: "#fff1f2", color: "#dc2626" }
                                }
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: member.status === "ACTIVE" ? "#22c55e" : "#ef4444",
                                  }}
                                />
                                {member.status === "ACTIVE" ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </td>

                          {/* Joined Date */}
                          <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                            {formatDate(member.joiningDate)}
                          </td>

                          {/* Action Buttons */}
                          <td className="px-4 py-3">
                            <Link
                              href={`/staff/edit/${member.id}`}
                              className="inline-flex items-center justify-center p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-5">
            <p className="text-sm text-gray-500">
              Page{" "}
              <span className="font-medium text-gray-700">{page}</span> of{" "}
              <span className="font-medium text-gray-700">{totalPages}</span>
              {totalStaff > 0 && (
                <span className="ml-2">• {totalStaff} total staff members</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}