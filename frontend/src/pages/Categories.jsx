import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

const categoryImages = {
  Smartphones:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=85",
  Laptops:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=85",
  Audio:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85",
  Wearables:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",
  "Smart Home":
    "https://images.unsplash.com/photo-1558002038-1055907df827?w=900&q=85",
  Gaming:
    "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=900&q=85",
  Cameras:
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=85",
  Accessories:
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900&q=85",
};

export default function PublicCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCategory && allProducts.length > 0) {
      const filtered = allProducts.filter(
        (p) =>
          p.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
      setProducts(filtered);
    } else {
      setProducts([]);
    }
  }, [selectedCategory, allProducts]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const catRes = await axios.get("/products/categories");
      setCategories(catRes.data || []);

      const prodRes = await axios.get("/products?page=1&limit=4");

      if (prodRes.data.success) {
        setAllProducts(prodRes.data.products || []);
      } else if (Array.isArray(prodRes.data)) {
        setAllProducts(prodRes.data);
      } else {
        setAllProducts([]);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
      setCategories([]);
      setAllProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryName) => {
    setSearchParams({ category: categoryName });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white">
        <div className="w-10 h-10 border-[3px] border-[#E8E8E8] border-t-[#080808] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#080808]">

      {/* PAGE HERO */}
      <section className="bg-[#080808] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]">
          <div className="absolute -right-20 -top-40 w-[450px] h-[450px] rounded-full border border-white" />
          <div className="absolute -right-5 -top-24 w-[320px] h-[320px] rounded-full border border-white" />
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-9 sm:py-11 relative z-10">
          <p className="text-[10px] tracking-[0.3em] font-bold text-[#AFAFAF] uppercase mb-4">
            GADGETHUBS / CATEGORIES
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                {selectedCategory || "Explore categories"}
                <span className="text-[#999999]">.</span>
              </h1>

              <p className="text-white/60 text-sm mt-3 max-w-md leading-relaxed">
                Discover technology for every part of your everyday life.
                Find what fits your world.
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-3xl font-semibold tabular-nums">
                {selectedCategory ? products.length : categories.length}
              </p>
              <p className="text-[10px] tracking-[0.2em] text-white/50 uppercase mt-1">
                {selectedCategory ? "Products found" : "Categories available"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-12">

        {/* SECTION HEADING */}
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#888888] uppercase mb-2">
              Browse our collection
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {selectedCategory ? "Selected products" : "Shop by category"}
              <span className="text-[#999999]">.</span>
            </h2>
          </div>

          {selectedCategory && (
            <button
              onClick={() => setSearchParams({})}
              className="text-xs font-bold tracking-wide border-b border-[#080808] pb-1 hover:text-[#777777] transition-colors"
            >
              ALL CATEGORIES ×
            </button>
          )}
        </div>

        {/* CATEGORY TABS */}
        <div className="flex flex-wrap gap-2 mb-9 pb-6 border-b border-[#E8E8E8]">
          <button
            onClick={() => setSearchParams({})}
            className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all duration-300 ${
              !selectedCategory
                ? "bg-[#080808] text-white"
                : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#080808] hover:text-white hover:border-[#080808]"
            }`}
          >
            All Categories
          </button>

          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all duration-300 ${
                selectedCategory === cat.name
                  ? "bg-[#080808] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#080808] hover:text-white hover:border-[#080808]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* SELECTED CATEGORY PRODUCTS */}
        {selectedCategory ? (
          products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#FAFAFA] rounded-2xl border border-[#E8E8E8]">
              <p className="text-[10px] tracking-[0.25em] text-[#999999] uppercase mb-4">
                Collection unavailable
              </p>
              <h3 className="text-2xl font-bold mb-3">
                No products found.
              </h3>
              <p className="text-sm text-[#777777]">
                No products in {selectedCategory} yet.
              </p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-6 px-7 py-3 bg-[#080808] text-white rounded-xl text-xs font-bold tracking-wider border border-[#080808] hover:bg-white hover:text-[#080808] transition-all"
              >
                VIEW ALL CATEGORIES
              </button>
            </div>
          )
        ) : (
          /* CATEGORY CARDS */
          categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {categories.map((cat, index) => (
                <button
                  key={cat.name}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="group relative h-[260px] text-left overflow-hidden bg-[#080808] border border-[#E8E8E8] rounded-[20px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(0,0,0,0.18)]"
                >
                  {/* COVER IMAGE */}
                  <img
                    src={
                      categoryImages[cat.name] ||
                      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=85"
                    }
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* DARK IMAGE OVERLAY */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10 group-hover:from-black/95 transition-all duration-300" />

                  {/* CARD CONTENT */}
                  <div className="absolute inset-0 p-6 sm:p-7 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] tracking-[0.2em] font-bold text-white/70">
                        COLLECTION / {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="w-9 h-9 rounded-full border border-white/50 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                        ↗
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold tracking-tight text-white">
                        {cat.name}
                      </h3>

                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs text-white/70">
                          {cat.productCount || 0} products
                        </span>

                        <span className="text-[10px] font-bold tracking-widest text-white">
                          EXPLORE →
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#FAFAFA] rounded-2xl border border-[#E8E8E8]">
              <h3 className="text-2xl font-bold mb-3">
                No categories yet.
              </h3>
              <p className="text-sm text-[#777777]">
                Check back later for new collections.
              </p>
            </div>
          )
        )}
      </main>
    </div>
  );
}