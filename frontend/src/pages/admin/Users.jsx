
import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Users as UsersIcon,
  ShieldCheck,
  ShoppingBag,
  RefreshCw,
  Search,
  AlertTriangle,
  CalendarDays,
  ArrowRight,
  UserRound,
  Sparkles,
} from "lucide-react";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("/auth/users", { withCredentials: true });
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const adminCount = users.filter((u) => u.role === "admin").length;
  const userCount = users.filter((u) => u.role === "user").length;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#E2E8F0] border-t-[#2563EB] mx-auto mb-4"></div>
          <p className="text-[#64748B] font-medium">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="relative overflow-hidden bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 lg:p-7">
        <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full bg-[#EFF6FF] blur-3xl opacity-80"></div>

        <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center border border-[#DBEAFE]">
              <UsersIcon size={27} strokeWidth={1.8} />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-1.5 h-5 rounded-full bg-[#2563EB]"></span>
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  Users Management
                </h2>
              </div>
              <p className="text-sm text-[#64748B]">
                Manage and monitor your registered accounts
              </p>
              <p className="text-xs text-[#94A3B8] mt-2">
                {users.length} total users · {adminCount} admins · {userCount} customers
              </p>
            </div>
          </div>

          <button
            onClick={fetchUsers}
            className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#0F172A] text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-md shadow-blue-900/10"
          >
            <RefreshCw size={16} />
            Refresh Users
          </button>
        </div>
      </div>

      {/* Stats Mini Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="relative overflow-hidden bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0] hover:shadow-md transition-all">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#2563EB]"></div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#64748B]">Total Users</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{users.length}</p>
              <p className="text-xs text-[#94A3B8] mt-1">Registered accounts</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <UsersIcon size={23} />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0] hover:shadow-md transition-all">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#64748B]"></div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#64748B]">Administrators</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{adminCount}</p>
              <p className="text-xs text-[#94A3B8] mt-1">Admin accounts</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] text-[#334155] flex items-center justify-center">
              <ShieldCheck size={23} />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0] hover:shadow-md transition-all">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#93C5FD]"></div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#64748B]">Customers</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{userCount}</p>
              <p className="text-xs text-[#94A3B8] mt-1">Customer accounts</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <ShoppingBag size={23} />
            </div>
          </div>
        </div>

      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-white border border-amber-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
            <AlertTriangle size={20} />
          </div>
          <p className="text-[#0F172A] font-medium text-sm">{error}</p>
          <button
            onClick={fetchUsers}
            className="ml-auto px-4 py-2 bg-[#EFF6FF] text-[#2563EB] rounded-lg text-sm font-medium hover:bg-[#DBEAFE] transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search and Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#0F172A]">All Users</h3>
          <p className="text-sm text-[#64748B] mt-1">
            View and manage registered accounts
          </p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
          />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-[#CBD5E1] rounded-xl focus:ring-1 focus:ring-[#0F172A] focus:border-[#0F172A] outline-none transition text-sm text-[#0F172A] placeholder:text-[#94A3B8] shadow-sm"
          />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((u) => (
            <div
              key={u._id}
              className="relative overflow-hidden bg-white rounded-2xl p-5 shadow-sm border border-[#0F172A] hover:shadow-lg hover:border-[#93C5FD] hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#2563EB] to-[#BFDBFE] opacity-0 group-hover:opacity-100 transition-opacity"></div>

              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl shrink-0 ${
                    u.role === "admin"
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {u.name?.charAt(0)?.toUpperCase() || "?"}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-[#0F172A] truncate">
                      {u.name || "No Name"}
                    </h3>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium border flex-shrink-0 ${
                        u.role === "admin"
                          ? "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]"
                          : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]"
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>

                  <p className="text-sm text-[#60A5FA] truncate mb-3">
                    {u.email}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <CalendarDays size={14} />
                    {new Date(u.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <Link
                  to={`/admin/users/${u._id}`}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] bg-[#F8FAFC] border border-transparent hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition"
                  title="View details"
                >
                  <ArrowRight size={18} />
                </Link>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                <span className="text-xs text-[#94A3B8] flex items-center gap-1.5">
                  <UserRound size={13} />
                  Account holder
                </span>
                <span className="text-xs font-medium text-[#64748B]">
                  {u.role === "admin" ? "Administrator" : "Customer"}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white border border-[#0F172A] rounded-2xl text-center py-14 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] flex items-center justify-center mx-auto mb-4 text-[#2563EB]">
              <UsersIcon size={30} strokeWidth={1.7} />
            </div>

            {searchTerm ? (
              <>
                <p className="text-[#475569] font-semibold">
                  No users match "{searchTerm}"
                </p>
                <p className="text-[#94A3B8] text-sm mt-1">
                  Try a different search
                </p>
              </>
            ) : (
              <>
                <p className="text-[#475569] font-semibold">No users found</p>
                <p className="text-[#94A3B8] text-sm mt-1">
                  Users will appear after registration
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* User count at bottom */}
      {filteredUsers.length > 0 && (
        <div className="flex items-center justify-center gap-2 text-sm text-[#94A3B8] pt-2">
          <Sparkles size={14} />
          Showing {filteredUsers.length} of {users.length} users
        </div>
      )}
    </div>
  );
}
