"use client";

import Image from "next/image";
import Link from "next/link";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  Edit,
  Loader2,
  Search,
  Plus,
} from "lucide-react";

import DeleteConfirmationModal from "@/app/components/products/DeleteConfirmationModal";

interface BillingRecord {
  id: string;
  invoiceNumber: string;
  finalAmount: number;
  paymentMethod:
  | "CASH"
  | "CREDIT_CARD"
  | "DEBIT_CARD"
  | "UPI"
  | "NET_BANKING";
  paymentStatus:
  | "PAID"
  | "PENDING"
  | "FAILED";
  status:
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED";
  createdAt: string;
  customer: {
    fullName: string;
    email?: string | null;
    profileImage?: string | null;
  };
  staff?: {
    fullName: string;
  };
}

const STATUS_OPTIONS = [
  {
    label: "All Status",
    value: "",
  },
  {
    label: "Completed",
    value: "COMPLETED",
  },
  {
    label: "Cancelled",
    value: "CANCELLED",
  },
  {
    label: "Refunded",
    value: "REFUNDED",
  },
];

const formatDate = (date: string | null) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const getPaymentStatusStyle = (
  status: BillingRecord["paymentStatus"]
) => {
  switch (status) {
    case "PAID":
      return "bg-green-100 text-green-700";
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    case "FAILED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getInvoiceStatusStyle = (
  status: BillingRecord["status"]
) => {
  switch (status) {
    case "COMPLETED":
      return "bg-blue-100 text-blue-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    case "REFUNDED":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const TableLoader = () => {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <tr key={index} className="border-b border-gray-100">
          {Array.from({ length: 9 }).map((__, i) => (
            <td key={i} className="px-2 sm:px-4 py-3 sm:py-4">
              <div className="h-3 sm:h-4 bg-gray-200 rounded animate-pulse" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

function StatusFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );
    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const selected =
    STATUS_OPTIONS.find(
      (option) => option.value === value
    ) || STATUS_OPTIONS[0];

  return (
    <div
      ref={ref}
      className="relative w-full md:w-[180px]"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-10 sm:h-11 px-3 sm:px-4 rounded-xl border bg-white text-xs sm:text-sm font-medium flex items-center justify-between transition-all ${
          open
            ? "border-blue-500 ring-2 ring-blue-100"
            : "border-gray-200 hover:border-gray-300"
        } text-black`}
      >
        <span>{selected.label}</span>
        <ChevronRight
          className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform ${
            open ? "rotate-90" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute top-12 left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
          {STATUS_OPTIONS.map((option) => {
            const active = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 text-left text-xs sm:text-sm transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-600 font-medium"
                    : "text-black hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BillingPage() {
  const [billing, setBilling] = useState<
    BillingRecord[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] =
    useState(false);
  const [searchLoading, setSearchLoading] =
    useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBilling, setTotalBilling] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");
  const [statusFilter, setStatusFilter] =
    useState("");
  const [selectedBilling, setSelectedBilling] =
    useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] =
    useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    setSearchLoading(true);
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchBilling = useCallback(
    async (
      pageNumber: number,
      searchText: string,
      status: string,
      isInitial = false
    ) => {
      try {
        if (isInitial) {
          setLoading(true);
        } else {
          setTableLoading(true);
        }

        const params = new URLSearchParams({
          page: pageNumber.toString(),
          limit: "10",
          search: searchText,
        });

        if (status) {
          params.set("status", status);
        }

        const response = await fetch(
          `/api/v1/billing/get?${params.toString()}`
        );
        const data = await response.json();

        if (data.success) {
          setBilling(data.data || []);
          setPage(data.pagination?.page || 1);
          setTotalPages(
            data.pagination?.totalPages || 1
          );
          setTotalBilling(
            data.pagination?.total || 0
          );
        } else {
          setBilling([]);
          setTotalBilling(0);
        }
      } catch (error) {
        console.error(error);
        setBilling([]);
        setTotalBilling(0);
      } finally {
        setLoading(false);
        setTableLoading(false);
        setSearchLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchBilling(
      1,
      debouncedSearch,
      statusFilter,
      billing.length === 0
    );
  }, [
    debouncedSearch,
    statusFilter,
    fetchBilling,
  ]);

  const handlePageChange = (
    newPage: number
  ) => {
    if (
      newPage >= 1 &&
      newPage <= totalPages
    ) {
      fetchBilling(
        newPage,
        debouncedSearch,
        statusFilter
      );
    }
  };

  const handleSelectBilling = (
    billingId: string
  ) => {
    setSelectedBilling((prev) =>
      prev.includes(billingId)
        ? prev.filter((id) => id !== billingId)
        : [...prev, billingId]
    );
  };

  const handleSelectAll = () => {
    if (
      selectedBilling.length === billing.length
    ) {
      setSelectedBilling([]);
    } else {
      setSelectedBilling(
        billing.map((item) => item.id)
      );
    }
  };

  const handleBulkDelete = () => {
    if (!selectedBilling.length) return;
    setDeleteError("");
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteError("");
    setIsDeleteModalOpen(false);
  };

  const confirmBulkDelete = async () => {
    try {
      setDeleting(true);
      const response = await fetch(
        "/api/v1/billing/delete",
        {
          method: "DELETE",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            billingIds: selectedBilling,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          "Failed to delete billing"
        );
      }

      setSelectedBilling([]);
      setIsDeleteModalOpen(false);
      await fetchBilling(
        page,
        debouncedSearch,
        statusFilter
      );
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Failed to delete billing"
      );
    } finally {
      setDeleting(false);
    }
  };

  const isAllSelected = useMemo(() => {
    return (
      billing.length > 0 &&
      selectedBilling.length ===
      billing.length
    );
  }, [billing, selectedBilling]);

  const hasSelection =
    selectedBilling.length > 0;

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 p-3 sm:p-4 md:p-6 shadow-sm">
      <DeleteConfirmationModal
        open={isDeleteModalOpen}
        count={selectedBilling.length}
        loading={deleting}
        error={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={confirmBulkDelete}
      />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-black">
            Billing Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
            Manage all invoices and payments
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/billing/create"
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-5 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Create Billing
          </Link>
        </div>
      </div>

      {/* SEARCH FILTER */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
          {searchLoading && (
            <Loader2 className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-blue-600" />
          )}
          <input
            type="text"
            placeholder="Search by invoice number or email..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full h-9 sm:h-11 pl-8 sm:pl-10 pr-8 sm:pr-10 rounded-lg sm:rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-black placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <StatusFilter
          value={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      {/* INITIAL LOADING */}
      {loading && billing.length === 0 && (
        <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] sm:min-w-[1000px] md:min-w-[1150px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {Array.from({ length: 9 }).map(
                    (_, index) => (
                      <th
                        key={index}
                        className="px-2 sm:px-4 py-3 sm:py-4"
                      />
                    )
                  )}
                </tr>
              </thead>
              <tbody className="bg-white">
                <TableLoader />
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EMPTY */}
      {!loading && billing.length === 0 && (
        <div className="border-2 border-dashed border-gray-200 rounded-xl sm:rounded-2xl py-10 sm:py-16 px-4 flex flex-col items-center justify-center">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3 sm:mb-4">
            <FileText className="w-5 h-5 sm:w-7 sm:h-7 text-gray-400" />
          </div>
          <h2 className="text-base sm:text-lg font-semibold text-black">
            No Billing Found
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Create your first invoice
          </p>
          <Link
            href="/billing/create"
            className="mt-4 sm:mt-5 inline-flex items-center gap-1.5 sm:gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-5 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Create Billing
          </Link>
        </div>
      )}

      {/* TABLE */}
      {!loading && billing.length > 0 && (
        <>
          <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-gray-200">
            {/* BULK DELETE BAR */}
            {hasSelection && (
              <div
                className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 sm:px-4 bg-blue-50 border-b border-blue-200 rounded-t-xl sm:rounded-t-2xl"
                style={{ height: "41px" }}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 accent-blue-600"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-gray-800">
                    {selectedBilling.length} Invoice{selectedBilling.length > 1 ? "s" : ""} Selected
                  </span>
                </div>
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-1.5 sm:gap-2 bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Delete Selected
                </button>
              </div>
            )}

            {/* TABLE LOADER OVERLAY */}
            {tableLoading && (
              <div className="absolute inset-0 z-20 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-white shadow-lg border border-gray-200">
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-blue-600" />
                  <span className="text-xs sm:text-sm font-medium text-black">
                    Loading invoices...
                  </span>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] sm:min-w-[1000px] md:min-w-[1150px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={handleSelectAll}
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 accent-blue-600"
                      />
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Customer
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Invoice #
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Amount
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500 hidden md:table-cell">
                      Payment Method
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Payment
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500 hidden sm:table-cell">
                      Date
                    </th>
                    <th className="px-2 sm:px-4 py-3 sm:py-4 text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-100">
                  {billing.map((invoice) => {
                    const selected =
                      selectedBilling.includes(
                        invoice.id
                      );
                    return (
                      <tr
                        key={invoice.id}
                        className={`transition-colors ${
                          selected
                            ? "bg-blue-50"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        {/* CHECKBOX */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() =>
                              handleSelectBilling(
                                invoice.id
                              )
                            }
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4 accent-blue-600"
                          />
                        </td>

                        {/* CUSTOMER */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 bg-blue-100 text-blue-700 flex items-center justify-center text-xs sm:text-sm font-semibold">
                              {invoice.customer
                                .profileImage ? (
                                <Image
                                  src={
                                    invoice.customer
                                      .profileImage
                                  }
                                  alt={
                                    invoice.customer
                                      .fullName
                                  }
                                  width={40}
                                  height={40}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                getInitials(
                                  invoice.customer
                                    .fullName
                                )
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-black truncate">
                                {
                                  invoice.customer
                                    .fullName
                                }
                              </p>
                              <p className="text-[10px] sm:text-xs text-gray-500 truncate hidden sm:block">
                                {invoice.customer
                                  .email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* INVOICE */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 whitespace-nowrap">
                          <span className="text-xs sm:text-sm font-semibold text-black">
                            {
                              invoice.invoiceNumber
                            }
                          </span>
                        </td>

                        {/* AMOUNT */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 whitespace-nowrap">
                          <span className="text-xs sm:text-sm font-bold text-black">
                            {formatCurrency(
                              invoice.finalAmount
                            )}
                          </span>
                        </td>

                        {/* PAYMENT METHOD - Hidden on mobile */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 whitespace-nowrap hidden md:table-cell">
                          <span className="text-xs sm:text-sm text-black">
                            {invoice.paymentMethod.replaceAll(
                              "_",
                              " "
                            )}
                          </span>
                        </td>

                        {/* PAYMENT STATUS */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold ${getPaymentStatusStyle(
                              invoice.paymentStatus
                            )}`}
                          >
                            {
                              invoice.paymentStatus
                            }
                          </span>
                        </td>

                        {/* STATUS */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold ${getInvoiceStatusStyle(
                              invoice.status
                            )}`}
                          >
                            {invoice.status}
                          </span>
                        </td>

                        {/* DATE - Hidden on mobile */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 whitespace-nowrap hidden sm:table-cell">
                          <span className="text-xs sm:text-sm text-gray-600">
                            {formatDate(
                              invoice.createdAt
                            )}
                          </span>
                        </td>

                        {/* ACTION */}
                        <td className="px-2 sm:px-4 py-3 sm:py-4 text-center">
                          <Link
                            href={`/billing/edit/${invoice.id}`}
                            className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-md sm:rounded-lg border border-gray-200 text-gray-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
                          >
                            <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mt-4 sm:mt-5">
            <p className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
              Page{" "}
              <span className="font-semibold text-black">
                {page}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-black">
                {totalPages}
              </span>
              {totalBilling > 0 && (
                <span className="ml-1 sm:ml-2">
                  • {totalBilling} total invoices
                </span>
              )}
            </p>

            <div className="flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2">
              <button
                onClick={() =>
                  handlePageChange(page - 1)
                }
                disabled={
                  page === 1 || tableLoading
                }
                className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-black hover:bg-gray-50 disabled:opacity-40 transition-all"
              >
                <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                Previous
              </button>

              <button
                onClick={() =>
                  handlePageChange(page + 1)
                }
                disabled={
                  page === totalPages ||
                  tableLoading
                }
                className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-black hover:bg-gray-50 disabled:opacity-40 transition-all"
              >
                Next
                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}     