

import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Trash2, Package, FolderOpen } from "lucide-react";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/products/categories", {
        withCredentials: true,
      });
      setCategories(res.data || []);
    } catch (err) {
      console.error("Categories error:", err);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    try {
      setAdding(true);
      await axios.post(
        "/products/categories",
        { name: newCategory.trim() },
        { withCredentials: true }
      );
      toast.success("Category added!");
      setNewCategory("");
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add category");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteCategory = async (name) => {
    if (!window.confirm(`Delete category "${name}"? It will be removed from all products.`)) return;

    try {
      await axios.delete(
        `/products/categories/${encodeURIComponent(name)}`,
        { withCredentials: true }
      );
      toast.success("Category deleted");
      fetchCategories();
    } catch (err) {
      toast.error("Failed to delete category");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#E2E8F0] border-t-[#2563EB]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-[#0F172A]">
          Categories
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          {categories.length} categories · Manage product categories
        </p>
      </div>

      {/* Add Category Form */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
        <h3 className="text-lg font-bold text-[#0F172A] mb-4">
          Add New Category
        </h3>

        <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Enter category name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 px-4 py-3 border border-[#CBD5E1] rounded-xl focus:ring-2 focus:ring-[#0F172A] focus:border-[#0F172A] outline-none text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition"
            required
          />

          <button
            type="submit"
            disabled={adding}
            className="px-6 py-3 bg-[#2563EB] hover:bg-[#0F172A] disabled:bg-[#CBD5E1] text-white rounded-xl font-medium transition shadow-lg shadow-blue-600/15 text-sm whitespace-nowrap"
          >
            {adding ? "Adding..." : "+ Add Category"}
          </button>
        </form>

        <p className="text-xs text-[#94A3B8] mt-2">
          Category will be available in the dropdown when creating products
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.length > 0 ? (
          categories.map((cat) => (
            <div
              key={cat.name}
              className="relative bg-gradient-to-br from-white to-[#F8FAFC] rounded-2xl shadow-sm border border-[#E2E8F0] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
            >
              {/* Silver Side Accent */}
              <div className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full bg-[#64748B]"></div>

              <div className="p-5 pl-6">
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F1F5F9] to-[#CBD5E1] border border-[#E2E8F0] flex items-center justify-center shrink-0 shadow-sm">
                      <Package size={25} className="text-[#334155]" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-bold text-[#2563EB] text-lg break-words">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#94A3B8] mt-1">
                        Product category
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteCategory(cat.name)}
                    className="text-[#94A3B8] hover:text-red-600 hover:bg-red-50 transition-all p-2 rounded-lg"
                    title="Delete category"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
                  <span className="text-sm text-[#64748B] flex items-center gap-2">
                    <Package size={16} className="text-[#64748B]" />
                    {cat.productCount || 0} products
                  </span>

                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${
                      cat.productCount > 0
                        ? "bg-[#ECFDF5] text-[#047857]"
                        : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {cat.productCount > 0 ? "Active" : "Empty"}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-[#E2E8F0]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
              <FolderOpen size={30} className="text-[#334155]" />
            </div>

            <p className="text-[#0F172A] font-semibold text-lg">
              No categories yet
            </p>
            <p className="text-[#64748B] text-sm mt-1">
              Add your first category above
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

