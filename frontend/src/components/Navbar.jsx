
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { totalQuantity, fetchCart } = useCart();

  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const initialFetchDone = useRef(false);

  useEffect(() => {
    checkAuth();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (user && !initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchCart();
    }
  }, [user, fetchCart]);

  const checkAuth = async () => {
    try {
      const res = await axios.get("/auth/me", {
        withCredentials: true,
      });

      const userData = res.data.user || res.data;
      setUser(userData);
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/products/categories");
      setCategories(res.data || []);
    } catch (err) {
      setCategories([]);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        "/auth/logout",
        {},
        { withCredentials: true }
      );

      setUser(null);
      setIsDropdownOpen(false);
      setIsMenuOpen(false);
      initialFetchDone.current = false;
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsCategoryOpen(false);
    setIsDropdownOpen(false);
  };

  if (isLoading) {
    return (
      <nav className="h-[76px] bg-white border-b border-[#E8E8E8]" />
    );
  }

  const isAdmin = user?.role === "admin";

  const linkStyle =
    "relative text-[11px] font-bold uppercase tracking-[1.5px] text-[#080808]/75 hover:text-[#080808] transition-all duration-300";

  const dropdownLink =
    "flex items-center justify-between px-5 py-3.5 text-sm text-[#080808] hover:bg-[#080808] hover:text-white transition-colors duration-200";

  // ADMIN NAVBAR
  if (isAdmin) {
    return (
      <nav className="sticky top-0 z-50 bg-[#080808] text-white border-b border-white/10 shadow-xl">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="h-[76px] flex items-center justify-between">

            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-[#080808] flex items-center justify-center font-black text-lg group-hover:bg-[#E8E8E8] transition">
                G
              </div>

              <div>
                <p className="text-sm font-bold tracking-[2px] uppercase">
                  GadgetHubs
                </p>
                <p className="text-[9px] tracking-[2px] text-white/40 uppercase">
                  Administration
                </p>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-8">
              {[
                ["Dashboard", "/admin/dashboard"],
                ["Products", "/admin/products"],
                ["Orders", "/admin/orders"],
                ["Users", "/admin/users"],
                ["Analytics", "/admin/analytics"],
              ].map(([label, path]) => (
                <Link
                  key={path}
                  to={path}
                  className="text-[11px] font-semibold uppercase tracking-[1.5px] text-white/70 hover:text-white transition"
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="hidden sm:block text-xs text-white/60 hover:text-white transition"
              >
                Back to Store
              </Link>

              <button
                onClick={handleLogout}
                className="px-5 py-2.5 rounded-full bg-white text-[#080808] text-xs font-bold uppercase tracking-wider hover:bg-[#E8E8E8] transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // PUBLIC NAVBAR
  return (
    <nav className="sticky top-0 z-50 bg-white text-[#080808] border-b border-[#E8E8E8] shadow-[0_4px_20px_rgba(0,0,0,0.035)]">

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">

        <div className="h-[76px] flex items-center justify-between">

          {/* BRAND */}
          <Link
            to="/"
            className="flex items-center gap-3 flex-shrink-0 group"
          >
            <img
              src="/logo.png"
              alt="GadgetHubs"
              // className="h-12 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                className="h-16 w-auto object-contain grayscale brightness-0"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden lg:flex items-center gap-9">

            <Link to="/" className={linkStyle}>
              Home
            </Link>

            <Link to="/products" className={linkStyle}>
              Products
            </Link>

            {/* CATEGORY DROPDOWN */}
            <div
              className="relative py-7"
              onMouseEnter={() => setIsCategoryOpen(true)}
              onMouseLeave={() => setIsCategoryOpen(false)}
            >
              <Link
                to="/categories"
                className={`${linkStyle} flex items-center gap-2`}
              >
                Categories
                <span
                  className={`text-[9px] transition-transform duration-300 ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </Link>

              {isCategoryOpen && (
                <div className="absolute top-full left-0 pt-2 w-64">
                  <div className="bg-white text-[#080808] rounded-2xl shadow-2xl overflow-hidden border border-[#E8E8E8]">

                    <div className="px-5 py-4 bg-[#E8E8E8]">
                      <p className="text-[10px] font-bold uppercase tracking-[2px] text-black/50">
                        Explore Collection
                      </p>
                      <p className="text-lg font-bold mt-1">
                        Categories
                      </p>
                    </div>

                    <div className="py-2">
                      {categories.slice(0, 8).map((cat) => (
                        <Link
                          key={cat.name}
                          to={`/categories?category=${encodeURIComponent(cat.name)}`}
                          onClick={() => setIsCategoryOpen(false)}
                          className={dropdownLink}
                        >
                          <span>{cat.name}</span>
                          <span className="text-xs text-black/40">
                            {cat.productCount || 0}
                          </span>
                        </Link>
                      ))}
                    </div>

                    <Link
                      to="/categories"
                      onClick={() => setIsCategoryOpen(false)}
                      className="block text-center bg-[#080808] text-white py-4 text-[10px] font-bold uppercase tracking-[2px] hover:bg-[#E8E8E8] hover:text-[#080808] transition"
                    >
                      View All Categories →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/new-arrivals" className={linkStyle}>
              New Arrivals
            </Link>

            <Link to="/contact" className={linkStyle}>
              Contact
            </Link>
          </div>

          {/* RIGHT SIDE */}
          <div className="hidden lg:flex items-center gap-5">

            {/* CART */}
            <Link
              to={user ? "/cart" : "/login"}
              className="relative w-10 h-10 flex items-center justify-center rounded-full border border-[#080808]/15 text-[#080808] hover:bg-[#080808] hover:text-white transition duration-300"
              aria-label="Shopping cart"
            >
              <svg
                className="w-[19px] h-[19px]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 002-1.6L22 7H6"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {totalQuantity > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#080808] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            {/* AUTHENTICATED USER */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-[#080808]/15 px-4 py-2.5 hover:bg-[#080808] hover:text-white transition duration-300"
                >
                  <span className="w-6 h-6 rounded-full bg-[#E8E8E8] flex items-center justify-center text-xs">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>

                  <span className="text-xs font-semibold max-w-24 truncate">
                    {user.name?.split(" ")[0]}
                  </span>

                  <span className="text-[9px]">▼</span>
                </button>

                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    <div className="absolute right-0 top-full mt-3 w-64 bg-white text-[#080808] rounded-2xl shadow-2xl overflow-hidden z-50 border border-[#E8E8E8]">

                      <div className="px-5 py-5 bg-[#E8E8E8]">
                        <p className="text-sm font-bold">
                          {user.name}
                        </p>
                        <p className="text-xs text-black/50 mt-1 truncate">
                          {user.email}
                        </p>
                      </div>

                      {[
                        ["My Profile", "/profile", "01"],
                        ["My Orders", "/my-orders", "02"],
                        ["Wishlist", "/wishlist", "03"],
                      ].map(([label, path, number]) => (
                        <Link
                          key={path}
                          to={path}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center justify-between px-5 py-4 text-sm hover:bg-[#080808] hover:text-white transition"
                        >
                          <span>{label}</span>
                          <span className="text-[10px] opacity-40">{number}</span>
                        </Link>
                      ))}

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-5 py-4 bg-[#080808] text-white text-sm hover:bg-[#E8E8E8] hover:text-[#080808] transition"
                      >
                        Logout →
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* GUEST */
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#080808] border border-[#080808]/15 hover:bg-[#080808] hover:text-white transition duration-300"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-full bg-[#080808] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#E8E8E8] hover:text-[#080808] transition duration-300"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE CART + MENU */}
          <div className="flex lg:hidden items-center gap-3">

            <Link
              to={user ? "/cart" : "/login"}
              className="relative w-10 h-10 flex items-center justify-center rounded-full border border-[#080808]/15 text-[#080808] hover:bg-[#080808] hover:text-white transition"
              aria-label="Shopping cart"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 002-1.6L22 7H6"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#080808] text-white text-[10px] font-bold flex items-center justify-center border border-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="w-10 h-10 rounded-full border border-[#080808]/15 text-[#080808] flex items-center justify-center hover:bg-[#080808] hover:text-white transition"
              aria-label="Toggle menu"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 6l12 12M18 6L6 18"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h16M4 17h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-[#E8E8E8] py-5 animate-in fade-in duration-200">

            {user && (
              <div className="mx-1 mb-5 p-4 rounded-xl bg-[#E8E8E8] border border-[#E8E8E8]">
                <p className="text-sm font-bold text-[#080808]">
                  {user.name}
                </p>
                <p className="text-xs text-black/50 mt-1">
                  {user.email}
                </p>
              </div>
            )}

            <div className="flex flex-col">
              {[
                ["Home", "/"],
                ["All Products", "/products"],
                ["Categories", "/categories"],
                ["New Arrivals", "/new-arrivals"],
                ["Contact Us", "/contact"],
              ].map(([label, path], index) => (
                <Link
                  key={path}
                  to={path}
                  onClick={closeMenu}
                  className="flex items-center justify-between py-4 px-2 border-b border-[#E8E8E8] text-sm font-semibold text-[#080808]/75 hover:text-white hover:bg-[#080808] transition"
                >
                  <span>{label}</span>
                  <span className="text-[10px] text-black/35">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </div>

            {/* MOBILE CATEGORIES */}
            {categories.length > 0 && (
              <div className="py-5 border-b border-[#E8E8E8]">
                <p className="px-2 mb-3 text-[10px] font-bold uppercase tracking-[2px] text-black/40">
                  Browse Categories
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {categories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/categories?category=${encodeURIComponent(cat.name)}`}
                      onClick={closeMenu}
                      className="px-3 py-3 rounded-xl bg-[#E8E8E8] text-xs font-medium text-[#080808] hover:bg-[#080808] hover:text-white transition"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* MOBILE ACCOUNT LINKS */}
            {user ? (
              <div className="pt-4 flex flex-col gap-1">

                {[
                  ["My Profile", "/profile"],
                  ["My Orders", "/my-orders"],
                  ["Wishlist", "/wishlist"],
                ].map(([label, path]) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={closeMenu}
                    className="px-3 py-3 text-sm font-medium text-[#080808]/70 hover:bg-[#080808] hover:text-white rounded-lg transition"
                  >
                    {label}
                  </Link>
                ))}

                <button
                  onClick={handleLogout}
                  className="mt-3 w-full rounded-full bg-[#080808] text-white py-3 text-xs font-bold uppercase tracking-wider hover:bg-[#E8E8E8] hover:text-[#080808] transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-center py-3 rounded-full border border-[#080808]/20 text-[#080808] text-xs font-bold uppercase tracking-wider hover:bg-[#080808] hover:text-white transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="text-center py-3 rounded-full bg-[#080808] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#E8E8E8] hover:text-[#080808] transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}

      </div>
    </nav>
  );
}
