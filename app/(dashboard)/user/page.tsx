"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
  phone: string | null;
  isVerified: boolean;
  profileImage: string | null;
  lastLogin: string | null;
  createdAt: string;
}

const P = "px-4 py-3";

const formatDate = (date: string | null) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const getInitials = (name: string) => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getRoleBadge = (role: UserRecord["role"]) => {
  switch (role) {
    case "ADMIN":
      return "bg-purple-100 text-purple-800";
    case "MANAGER":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function UserPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("");

  const fetchUsers = useCallback(
    async (
      pageNumber: number,
      searchText: string,
      role: string,
      isVerified: string
    ) => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: pageNumber.toString(),
          limit: "10",
          search: searchText,
        });

        if (role) {
          params.set("role", role);
        }

        if (isVerified) {
          params.set("isVerified", isVerified);
        }

        const res = await fetch(`/api/v1/user/get?${params.toString()}`);
        const data = await res.json();

        if (data.success) {
          setUsers(data.data || []);
          setPage(data.pagination.page);
          setTotalPages(data.pagination.totalPages || 1);
          setTotalUsers(data.pagination.total || 0);
        } else {
          setUsers([]);
          setTotalUsers(0);
          setTotalPages(1);
        }
      } catch {
        setUsers([]);
        setTotalUsers(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(1, debouncedSearch, roleFilter, verifiedFilter);
    }, 0);

    return () => clearTimeout(timer);
  }, [debouncedSearch, fetchUsers, roleFilter, verifiedFilter]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchUsers(newPage, debouncedSearch, roleFilter, verifiedFilter);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all your users here</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_180px_180px] gap-3 mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400 bg-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
        >
          <option value="">All roles</option>
          <option value="ADMIN">Admin</option>
          <option value="MANAGER">Manager</option>
          <option value="STAFF">Staff</option>
        </select>

        <select
          value={verifiedFilter}
          onChange={(e) => setVerifiedFilter(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
        >
          <option value="">All status</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
      </div>

      {loading && (
        <div className="py-12 flex justify-center text-gray-500">Loading...</div>
      )}

      {!loading && users.length === 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
          <p className="text-gray-500 text-lg">No users found</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <>
          <div className="mb-4 text-sm text-gray-500">
            Showing {users.length} of {totalUsers} users
          </div>

          <div className="relative overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full table-fixed">
              <colgroup>
                <col style={{ width: "280px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "130px" }} />
                <col style={{ width: "140px" }} />
                <col style={{ width: "140px" }} />
              </colgroup>

              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>User</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Role</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Phone</th>
                  <th className={`${P} text-center text-sm font-semibold text-gray-700`}>Status</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Last Login</th>
                  <th className={`${P} text-left text-sm font-semibold text-gray-700`}>Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {users.map((user) => (
                  <tr key={user.id} className="bg-white hover:bg-gray-50 transition-colors">
                    <td className={`${P}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
                          {user.profileImage?.startsWith("/") ? (
                            <Image
                              src={user.profileImage}
                              alt={user.name}
                              width={40}
                              height={40}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-blue-700">
                              {getInitials(user.name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                          <p className="text-sm text-gray-500 truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className={`${P}`}>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRoleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>

                    <td className={`${P} text-sm text-gray-700 truncate`}>
                      {user.phone || "-"}
                    </td>

                    <td className={`${P} text-center`}>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        user.isVerified
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {user.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td className={`${P} text-sm text-gray-700 whitespace-nowrap`}>
                      {formatDate(user.lastLogin)}
                    </td>

                    <td className={`${P} text-sm text-gray-700 whitespace-nowrap`}>
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
