
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { items, loading: cartLoading } = useCart();
  const [processing, setProcessing] = useState(false);

  // Receive selected product IDs from Cart page
  const selectedProductIds = location.state?.selectedProductIds || [];

  // Display only selected products
  const selectedItems = items.filter((item) => {
    const productId = String(
      item.product?._id ||
      item.productId?._id ||
      item.productId ||
      item.product
    );

    return selectedProductIds.includes(productId);
  });

  const totalQuantity = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = selectedItems.reduce(
    (sum, item) =>
      sum + Number(item.price ?? item.product?.price ?? 0) * item.quantity,
    0
  );

  const handlePayWithKhalti = async () => {
    if (selectedItems.length === 0) {
      toast.error("Please select products from your cart first.");
      navigate("/cart");
      return;
    }

    setProcessing(true);

    try {
      const response = await axios.get("/payment/getpayment", {
        withCredentials: true,
        params: {
          selectedProductIds: selectedProductIds.join(",")
        }
      });

      const paymentUrl = response.data?.data?.payment_url;

      if (response.data?.success && paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.error(response.data?.message || "Could not start payment");
        setProcessing(false);
      }
    } catch (error) {
      console.error("Checkout error:", error);

      const errorMsg =
        error.response?.data?.message || "Payment initiation failed";

      toast.error(errorMsg);
      setProcessing(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600"></div>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            No Products Selected
          </h2>
          <p className="text-gray-500 mb-6">
            Please select products from your cart before checking out.
          </p>
          <button
            onClick={() => navigate("/cart")}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition"
          >
            Return to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Checkout
        </h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">
            Order Summary
          </h2>

          <div className="divide-y divide-gray-100">
            {selectedItems.map((item) => {
              const name = item.product?.name || item.name;
              const image = item.product?.image || item.image;
              const price = Number(
                item.product?.price ?? item.price ?? 0
              );

              const imageUrl = image
                ? image.startsWith("http")
                  ? image
                  : `http://localhost:8000${image}`
                : "https://placehold.co/60x60/fafafa/cccccc?text=No+Image";

              return (
                <div
                  key={item._id || item.productId}
                  className="flex items-center justify-between py-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={imageUrl}
                      alt={name}
                      className="w-14 h-14 object-cover rounded-lg"
                    />

                    <div>
                      <p className="font-semibold text-gray-900">
                        {name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <p className="font-semibold text-gray-900">
                    रू {(price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-100">
            <span className="text-gray-600">
              Total ({totalQuantity} items)
            </span>

            <span className="text-2xl font-bold text-primary-600">
              रू {totalPrice.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <button
          onClick={handlePayWithKhalti}
          disabled={processing}
          className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition shadow-lg shadow-primary-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {processing ? "Redirecting to Khalti..." : "Pay with Khalti →"}
        </button>
      </div>
    </div>
  );
}
