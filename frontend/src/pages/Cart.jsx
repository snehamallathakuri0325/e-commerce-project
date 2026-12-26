
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState([]);

  const {
    items,
    totalQuantity,
    loading,
    fetchCart,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useCart();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Get product ID consistently
  const getProductId = (item) =>
    String(
      item.product?._id ||
      item.productId?._id ||
      item.productId ||
      item.product
    );

  // Remove selections for products no longer in cart
  useEffect(() => {
    const currentIds = items.map(getProductId);
    setSelectedItems((previous) =>
      previous.filter((id) => currentIds.includes(id))
    );
  }, [items]);

  const handleSelectItem = (productId) => {
    setSelectedItems((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  const allSelected =
    items.length > 0 &&
    items.every((item) => selectedItems.includes(getProductId(item)));

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(getProductId));
    }
  };

  const selectedProducts = items.filter((item) =>
    selectedItems.includes(getProductId(item))
  );

  const selectedQuantity = selectedProducts.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const selectedTotal = selectedProducts.reduce(
    (sum, item) => sum + Number(item.price ?? item.product?.price ?? 0) * item.quantity,
    0
  );

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      await removeFromCart(productId);
      return;
    }

    await updateQuantity(productId, newQuantity);
  };

  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) return;
    await clearCart();
    setSelectedItems([]);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one product to checkout.");
      return;
    }

    navigate("/checkout", {
      state: { selectedProductIds: selectedItems }
    });
  };

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-gray-500 font-medium">Loading cart...</p>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Your Cart is Empty
          </h2>
          <p className="text-gray-500 mb-8 text-lg">
            Looks like you haven't added any items yet. Start shopping now!
          </p>
          <Link
            to="/products"
            className="inline-block px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition"
          >
            Start Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
            <p className="text-gray-500 mt-1">
              {totalQuantity} items in your cart
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleClearCart}
              className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition"
            >
              Clear Cart
            </button>

            <Link
              to="/products"
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition"
            >
              Continue Shopping →
            </Link>
          </div>
        </div>

        {/* Select All */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <label className="flex items-center gap-3 font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              className="w-5 h-5 accent-primary-600"
            />
            Select All Products
          </label>
        </div>

        {/* Cart Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">

            {items.map((item) => {
              const product = item.product || {};
              const productId = getProductId(item);
              const name = product.name || item.name || "Unknown Product";
              const price = Number(product.price ?? item.price ?? 0);
              const image = product.image || item.image;

              const imageUrl = image
                ? image.startsWith("http")
                  ? image
                  : `http://localhost:8000${image}`
                : "https://placehold.co/400x300/fafafa/cccccc?text=No+Image";

              const subtotal = price * item.quantity;
              const isSelected = selectedItems.includes(productId);

              return (
                <div
                  key={item._id || productId}
                  className={`p-6 transition-colors ${
                    isSelected ? "bg-primary-50/30" : "hover:bg-gray-50/50"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row gap-4">

                    {/* Selection Checkbox */}
                    <div className="flex items-start pt-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectItem(productId)}
                        className="w-5 h-5 accent-primary-600 cursor-pointer"
                        aria-label={`Select ${name}`}
                      />
                    </div>

                    {/* Product Image */}
                    <div className="sm:w-32 h-32 flex-shrink-0 bg-gray-100 rounded-xl overflow-hidden">
                      <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 text-lg">
                            {name}
                          </h3>

                          <p className="text-sm text-gray-500">
                            {product.category || "Uncategorized"}
                          </p>

                          <p className="text-sm font-semibold text-gray-900 mt-2">
                            रू {price.toLocaleString("en-IN")}
                          </p>
                        </div>

                        {/* Quantity and Remove */}
                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    productId,
                                    item.quantity - 1
                                  )
                                }
                                disabled={item.quantity <= 1 || loading}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white hover:bg-gray-200 disabled:opacity-50 text-lg font-bold"
                              >
                                −
                              </button>

                              <span className="w-10 text-center font-semibold">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    productId,
                                    item.quantity + 1
                                  )
                                }
                                disabled={loading}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white hover:bg-gray-200 disabled:opacity-50 text-lg font-bold"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(productId)}
                              disabled={loading}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                              aria-label="Remove item"
                            >
                              Remove
                            </button>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Subtotal</p>
                            <p className="font-bold text-gray-900 text-lg">
                              रू {subtotal.toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Selected Cart Summary */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

            <div>
              <p className="text-sm text-gray-500">Selected Products</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedQuantity}
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-500">Selected Total</p>
              <p className="text-3xl font-bold text-primary-600">
                रू {selectedTotal.toLocaleString("en-IN")}
              </p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={selectedItems.length === 0 || loading}
              className="w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition"
            >
              Proceed to Checkout →
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
