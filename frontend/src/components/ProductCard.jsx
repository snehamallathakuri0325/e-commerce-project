
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const {
    user,
    isInCart,
    addToCart,
    fetchCart,
    loading: cartLoading
  } = useCart();

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const inCart = isInCart(product._id);

  const handleAdd = async (e) => {
    e.stopPropagation();

    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      const result = await addToCart(product);

      if (result.success) {
        toast.success("Added to cart!");
        await fetchCart();
      }
    } catch (error) {
      toast.error(error || "Could not add to cart");
    } finally {
      setLoading(false);
    }
  };

  const goToDetail = () => {
    navigate(`/products/${product._id}`);
  };

  return (
    <div
      onClick={goToDetail}
      className="group bg-white rounded-[20px] overflow-hidden border border-[#E8E8E8] hover:border-[#080808] transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)]"
    >
      {/* Product Image */}
      <div className="relative overflow-hidden h-56 bg-[#F7F7F7]">

        <img
          src={
            product.image?.startsWith("http")
              ? product.image
              : product.image
              ? `http://localhost:8000${product.image}`
              : "https://placehold.co/400x300/fafafa/cccccc?text=No+Image"
          }
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />

        {/* Stock Badges */}
        {product.stock === 0 && (
          <div className="absolute top-4 left-4 bg-[#080808] text-white text-[10px] font-bold tracking-widest uppercase px-3 py-2 rounded-full">
            Sold Out
          </div>
        )}

        {product.stock > 0 && product.stock <= 3 && (
          <div className="absolute top-4 left-4 bg-white text-[#080808] border border-[#E8E8E8] text-[10px] font-bold tracking-widest uppercase px-3 py-2 rounded-full">
            Only {product.stock} Left
          </div>
        )}

        {/* View Details */}
        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="bg-white text-[#080808] text-xs font-bold tracking-widest uppercase px-6 py-3 rounded-full transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
            View Details →
          </span>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-5">

        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#777777]">
            {product.category || "General"}
          </span>

          <span className="text-[10px] text-[#999999] tracking-wider">
            GH / {String(product._id).slice(-4).toUpperCase()}
          </span>
        </div>

        <h3 className="font-bold text-[#080808] text-base mb-2 line-clamp-1 group-hover:underline underline-offset-4 decoration-[#080808]">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-sm text-[#777777] mb-5 line-clamp-2 leading-relaxed">
            {product.description.length > 80
              ? product.description.substring(0, 80) + "..."
              : product.description}
          </p>
        )}

        {/* Price and Cart */}
        <div className="flex items-center justify-between pt-4 border-t border-[#EEEEEE] gap-2">

          <div>
            <span className="font-bold text-xl text-[#080808]">
              रू{product.price?.toLocaleString("en-IN")}
            </span>

            {product.stock > 3 && product.stock <= 5 && (
              <span className="block text-[10px] text-[#777777] mt-1">
                Only {product.stock} left
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={loading || inCart || product.stock === 0 || cartLoading}
            className={`px-4 py-3 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 ${
              inCart
                ? "bg-[#E8E8E8] text-[#080808] border border-[#E8E8E8] cursor-default"
                : product.stock === 0
                ? "bg-[#F5F5F5] text-[#999999] border border-[#E8E8E8] cursor-not-allowed"
                : "bg-[#080808] text-white border border-[#080808] hover:bg-white hover:text-[#080808] active:scale-95"
            }`}
          >
            {loading ? (
              <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
            ) : inCart ? (
              "✓ In Cart"
            ) : product.stock === 0 ? (
              "Sold Out"
            ) : (
              "ADD TO CART"
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
