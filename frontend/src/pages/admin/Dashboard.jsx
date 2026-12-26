import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Package,
  Users,
  Wallet,
  AlertTriangle,
  Plus,
  Store,
  RefreshCw,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalCategories: 0,
    outOfStock: 0,
    lowStock: 0,
    totalValue: 0,
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch current user
      const userRes = await axios.get("/auth/me", { withCredentials: true });
      setUser(userRes.data.user || userRes.data);

      // Fetch dashboard statistics
      const statsRes = await axios.get("/products/admin/stats", {
        withCredentials: true,
      });

      const data = statsRes.data;

      // Set stats from backend
      setStats({
        totalProducts: data.totalProducts || 0,
        totalUsers: data.totalUsers || 0,
        totalCategories: data.totalCategories || 0,
        outOfStock: data.outOfStock || 0,
        lowStock: data.lowStock || 0,
        totalValue: data.totalValue || 0,
      });

      // Set recent items for preview cards
      setRecentProducts(data.recentProducts || []);
      setRecentUsers(data.recentUsers || []);

    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Failed to load dashboard. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return "रू" + new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-[#F4F6F9]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#E2E8F0] border-t-[#2563EB] mx-auto mb-4"></div>
          <p className="text-[#64748B] font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-[#F4F6F9]">

      {/* Welcome Banner */}
      {/* <div className="relative overflow-hidden bg-gradient-to-r from-[#090D16] to-[#111827] rounded-xl p-6 lg:p-8 text-white shadow-lg"> */}
        <div
className="relative overflow-hidden rounded-xl px-6 py-12 lg:px-8 lg:py-12 text-white shadow-lg bg-cover bg-center"          style={{
          backgroundImage: "url('https://i.pinimg.com/736x/17/c0/8f/17c08fa6557fe6178b2d245956222970.jpg')",
               }}
>
        <div className="absolute -top-20 -right-10 w-72 h-72 rounded-full bg-[#2563EB]/10 blur-3xl"></div>
        <div className="absolute -bottom-24 right-1/3 w-64 h-64 rounded-full bg-[#2563EB]/10 blur-3xl"></div>

        <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
              <span className="text-xs uppercase tracking-[0.15em] text-[#9CA3AF] font-semibold">
                Admin Overview
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold mb-2 text-white">
              Welcome back, {user?.name?.split(" ")[0] || "Admin"}
            </h2>

            <p className="text-[#9CA3AF] text-sm lg:text-base">
              Here's what's happening with your store today.
            </p>

            <div className="flex flex-wrap items-center gap-5 mt-5 text-sm">
              <div className="flex items-center gap-2 text-[#D1D5DB]">
                <Package size={16} className="text-[#60A5FA]" />
                {stats.totalProducts} Products
              </div>
              <div className="flex items-center gap-2 text-[#D1D5DB]">
                <Users size={16} className="text-[#60A5FA]" />
                {stats.totalUsers} Users
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="flex items-center px-4 py-2.5 bg-[#1F2937] hover:bg-[#374151] text-white rounded-lg transition text-sm font-medium border border-[#374151]"
            >
              <RefreshCw size={16} className="mr-2" />
              Refresh
            </button>

            <Link
              to="/admin/add-product"
              className="flex items-center px-5 py-2.5 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] transition text-sm font-semibold shadow-md shadow-blue-900/20"
            >
              <Plus size={17} className="mr-1.5" />
              Add Product
            </Link>
          </div>

        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-white border border-red-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-red-50">
            <AlertTriangle size={20} className="text-red-600" />
          </div>

          <p className="text-[#0F172A] font-medium text-sm">{error}</p>

          <button
            onClick={fetchDashboardData}
            className="ml-auto px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-[#1D4ED8] transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">

        {[
          {
            label: "Total Products",
            value: stats.totalProducts,
            subtext: `${stats.totalCategories} categories`,
            icon: <Package size={21} strokeWidth={1.8} />,
            iconColor: "text-[#2563EB]",
            iconBg: "bg-[#EFF6FF]",
            accent: "border-l-[#2563EB]",
          },
          {
            label: "Total Users",
            value: stats.totalUsers,
            subtext: "Registered accounts",
            icon: <Users size={21} strokeWidth={1.8} />,
            iconColor: "text-[#7C3AED]",
            iconBg: "bg-[#F5F3FF]",
            accent: "border-l-[#7C3AED]",
          },
          {
            label: "Inventory Value",
            value: formatCurrency(stats.totalValue),
            subtext: "Current stock value",
            icon: <Wallet size={21} strokeWidth={1.8} />,
            iconColor: "text-[#059669]",
            iconBg: "bg-[#ECFDF5]",
            accent: "border-l-[#059669]",
          },
          {
            label: "Out of Stock",
            value: stats.outOfStock,
            subtext: stats.outOfStock > 0 ? "Needs attention" : "No stock issues",
            icon: <AlertTriangle size={21} strokeWidth={1.8} />,
            iconColor: "text-[#D97706]",
            iconBg: "bg-[#FFFBEB]",
            accent: "border-l-[#D97706]",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className={`bg-white rounded-xl p-5 lg:p-6 shadow-sm border border-[#E2E8F0] border-l-4 ${stat.accent} hover:shadow-md transition-all duration-200`}
          >
            <div className="flex items-center justify-between mb-5">
              <div className={`p-3 rounded-xl ${stat.iconBg} ${stat.iconColor}`}>
                {stat.icon}
              </div>

              <TrendingUp size={17} className="text-[#CBD5E1]" />
            </div>

            <p className="text-2xl lg:text-3xl font-bold text-[#0F172A] mb-1">
              {stat.value}
            </p>

            <p className="text-sm font-medium text-[#64748B]">
              {stat.label}
            </p>

            <p className="text-xs mt-2 text-[#94A3B8]">
              {stat.subtext}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">Quick Actions</h3>
            <p className="text-sm text-[#64748B] mt-1">
              Frequently used management tools
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">

          <Link
            to="/admin/add-product"
            className="bg-white rounded-xl p-5 lg:p-6 shadow-sm border border-[#E2E8F0] hover:shadow-md hover:border-[#1E293B] transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] flex items-center justify-center mb-4 text-[#1E293B] group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] transition">
              <Plus size={24} strokeWidth={1.8} />
            </div>

            <h3 className="text-base font-bold text-[#0F172A] mb-1">
              Add Product
            </h3>

            <p className="text-sm text-[#64748B]">
              Create a new product listing
            </p>

            <ArrowRight size={18} className="mt-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition" />
          </Link>

          <Link
            to="/admin/users"
            className="bg-white rounded-xl p-5 lg:p-6 shadow-sm border border-[#E2E8F0] hover:shadow-md hover:border-[#1E293B] transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] flex items-center justify-center mb-4 text-[#1E293B] group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] transition">
              <Users size={24} strokeWidth={1.8} />
            </div>

            <h3 className="text-base font-bold text-[#0F172A] mb-1">
              Manage Users
            </h3>

            <p className="text-sm text-[#64748B]">
              {stats.totalUsers} registered users
            </p>

            <ArrowRight size={18} className="mt-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition" />
          </Link>

          <Link
            to="/"
            className="bg-white rounded-xl p-5 lg:p-6 shadow-sm border border-[#E2E8F0] hover:shadow-md hover:border-[#1E293B] transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] flex items-center justify-center mb-4 text-[#1E293B] group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] transition">
              <Store size={24} strokeWidth={1.8} />
            </div>

            <h3 className="text-base font-bold text-[#0F172A] mb-1">
              View Store
            </h3>

            <p className="text-sm text-[#64748B]">
              Visit your public storefront
            </p>

            <ArrowRight size={18} className="mt-4 text-[#94A3B8] group-hover:text-[#2563EB] group-hover:translate-x-1 transition" />
          </Link>

        </div>
      </div>

      {/* Recent Products + Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">

        {/* Recent Products */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5 lg:p-6">

          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Recent Products
              </h3>
              <p className="text-sm text-[#64748B] mt-1">
                {stats.totalProducts} products in your inventory
              </p>
            </div>

            <Link
              to="/admin/products"
              className="flex items-center text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition"
            >
              View All <ArrowRight size={15} className="ml-1" />
            </Link>
          </div>

          {recentProducts.length > 0 ? (
            <div className="space-y-2">
              {recentProducts.map((product) => {
                const stock = product.stock || 0;

                const statusColor =
                  stock === 0
                    ? "bg-red-50 text-red-600 border border-red-100"
                    : stock <= 5
                      ? "bg-amber-50 text-amber-700 border border-amber-100"
                      : "bg-[#ECFDF5] text-[#059669] border border-[#D1FAE5]";

                const statusText =
                  stock === 0
                    ? "Out of stock"
                    : stock <= 5
                      ? "Low stock"
                      : "In stock";

                return (
                  <div
                    key={product._id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#F8FAFC] transition-colors"
                  >
                    {product.image ? (
                      <img
                      src={
                      product.image.startsWith("http")
                      ? product.image
                      : `${import.meta.env.VITE_BACKEND_URL.replace("/api", "")}${product.image}`
                          }
                      alt={product.name}
                      className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0]"
                  />
                  ) : (
                      <div className="w-12 h-12 bg-[#F1F5F9] rounded-lg flex items-center justify-center text-[#475569]">
                        <Package size={21} />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#0F172A] text-sm truncate">
                        {product.name}
                      </p>

                      <p className="text-xs text-[#64748B] mt-1 truncate">
                        {product.category || "Uncategorized"}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#0F172A] text-sm mb-1">
                        {formatCurrency(product.price)}
                      </p>

                      <span className={`inline-block text-[11px] px-2 py-1 rounded-full font-semibold ${statusColor}`}>
                        {stock} · {statusText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-xl bg-[#F1F5F9] flex items-center justify-center mx-auto mb-3 text-[#64748B]">
                <Package size={26} />
              </div>
              <p className="text-[#64748B] text-sm">No products yet</p>
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5 lg:p-6">

          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Recent Users
              </h3>
              <p className="text-sm text-[#64748B] mt-1">
                {stats.totalUsers} registered accounts
              </p>
            </div>

            <Link
              to="/admin/users"
              className="flex items-center text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition"
            >
              View All <ArrowRight size={15} className="ml-1" />
            </Link>
          </div>

          {recentUsers.length > 0 ? (
            <div className="space-y-2">
              {recentUsers.map((u) => (
                <div
                  key={u._id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    u.role === "admin"
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}>
                    {u.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#0F172A] text-sm truncate">
                      {u.name || "N/A"}
                    </p>

                    <p className="text-xs text-[#64748B] truncate mt-1">
                      {u.email}
                    </p>
                  </div>

                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                    u.role === "admin"
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-xl bg-[#F1F5F9] flex items-center justify-center mx-auto mb-3 text-[#64748B]">
                <Users size={26} />
              </div>
              <p className="text-[#64748B] text-sm">No users yet</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;