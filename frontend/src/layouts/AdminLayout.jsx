import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Zap,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Mail,
  Settings,
  Store,
  LogOut,
  UserRound,
  Menu,
  ChevronDown,
} from "lucide-react";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [productsOpen, setProductsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await axios.get("/auth/me", { withCredentials: true });
        const userData = res.data.user || res.data;
        if (userData.role !== "admin") {
          navigate("/");
          return;
        }
        setUser(userData);
      } catch (err) {
        navigate("/login");
      }
    };
    fetchAdmin();
  }, [navigate]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const productPaths = ["/admin/products", "/admin/add-product", "/admin/categories", "/admin/edit-product"];
    if (productPaths.some(path => location.pathname.startsWith(path))) {
      setProductsOpen(true);
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await axios.post("/auth/logout", {}, { withCredentials: true });
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const isActive = (path) => {
    if (path === "/admin" && location.pathname === "/admin") return true;
    if (path !== "/admin" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const productSubLinks = [
    { path: "/admin/products", icon: Package, label: "All Products" },
    { path: "/admin/add-product", icon: Package, label: "Create Product" },
    { path: "/admin/categories", icon: LayoutDashboard, label: "Categories" },
  ];

  const menuItems = [
    { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard", type: "link" },
    { type: "dropdown", icon: Package, label: "Products", subLinks: productSubLinks },
    { path: "/admin/orders", icon: ShoppingCart, label: "Orders", type: "link" },
    { path: "/admin/users", icon: Users, label: "Users", type: "link" },
    { path: "/admin/analytics", icon: ChartNoAxesCombined, label: "Analytics", type: "link" },
    { path: "/admin/contacts", icon: Mail, label: "Contacts", type: "link" },
    { path: "/admin/settings", icon: Settings, label: "Settings", type: "link" },
  ];

  const currentPage = menuItems.find(item => {
    if (item.type === "link") return isActive(item.path);
    if (item.type === "dropdown") return item.subLinks.some(sl => location.pathname.startsWith(sl.path));
    return false;
  })?.label || "Admin";

  const isProductActive = productSubLinks.some(sl => location.pathname.startsWith(sl.path));

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex">

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#222222] text-white transform transition-transform duration-300 ease-in-out shadow-xl ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex flex-col h-full">

          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link to="/admin/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
                <Zap size={22} className="text-[#222222]" />
              </div>
              <div>
                <span className="text-lg font-bold text-white block leading-tight">GadgetHubs</span>
                <span className="text-xs text-gray-400 font-medium">Admin Panel</span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;

              if (item.type === "dropdown") {
                return (
                  <div key="products">
                    <button
                      onClick={() => setProductsOpen(!productsOpen)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isProductActive ? "bg-[#4776C7]/20 text-white" : "text-gray-300 hover:bg-white/10 hover:text-white"}`}
                    >
                      <Icon size={19} />
                      <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
                      <ChevronDown size={16} className={`transition-transform duration-200 ${productsOpen ? "rotate-180" : ""}`} />
                    </button>

                    <div className={`overflow-hidden transition-all duration-300 ${productsOpen ? "max-h-60 opacity-100 mt-1" : "max-h-0 opacity-0"}`}>
                      <div className="ml-4 pl-4 border-l border-white/20 space-y-1">
                        {item.subLinks.map((sub) => {
                          const SubIcon = sub.icon;
                          return (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setSidebarOpen(false)}
                              className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm ${location.pathname === sub.path || (sub.path !== "/admin/products" && location.pathname.startsWith(sub.path)) ? "bg-[#EAF0FA] text-[#222222] shadow-md font-semibold" : "text-gray-300 hover:bg-white/10 hover:text-white"}`}
                            >
                              <SubIcon size={16} />
                              <span className="font-medium">{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive(item.path) ? "bg-[#4776C7] text-white shadow-lg font-semibold" : "text-gray-300 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon size={19} />
                  <span className="font-medium text-sm">{item.label}</span>
                  {isActive(item.path) && (
                    <span className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-3 border-t border-white/10 space-y-1">
            <Link
              to="/"
              className="flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition"
            >
              <Store size={18} />
              <span className="text-sm">View Store</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition"
            >
              <LogOut size={18} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">

        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-[#E8E8E8] sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-white hover:bg-[#222222] p-2 rounded-lg transition"
              >
                <Menu size={23} />
              </button>
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block w-1 h-6 bg-[#4776C7] rounded-full"></div>
                <h1 className="text-lg font-bold text-[#222222]">{currentPage}</h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="hidden md:flex items-center space-x-2 bg-[#F7F8FA] px-3 py-1.5 rounded-lg border border-[#E8E8E8]">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-gray-600 font-medium">
                  System Time: <span className="text-gray-900 font-mono">{currentTime}</span>
                </span>
              </div>

              <Link
                to="/admin/profile"
                className="flex items-center space-x-2 text-gray-600 hover:text-[#4776C7] p-2 rounded-lg hover:bg-[#EAF0FA] transition"
              >
                <UserRound size={19} />
                <span className="text-sm font-medium hidden sm:block">Profile</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-[#F7F8FA] overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
