import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [status, setStatus] = useState("Verifying your payment...");

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const pidx = searchParams.get("pidx");

        if (!pidx) {
          setStatus("Payment reference not found.");
          return;
        }

        const response = await axios.post(
          "/payment/verifypayment",
          { pidx },
          { withCredentials: true }
        );

        if (response.data.success) {
          await clearCart();
          setStatus("Payment successful! Your order has been paid.");
          toast.success("Payment successful!");
        } else {
          setStatus("Payment could not be verified.");
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        setStatus("Unable to verify payment. Please contact support.");
      }
    };

    verifyPayment();
  }, []);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-3xl font-bold mb-4">{status}</h1>
      <button
        onClick={() => navigate("/")}
        className="px-6 py-3 bg-primary-600 text-white rounded-xl"
      >
        Go Home
      </button>
    </div>
  );
}