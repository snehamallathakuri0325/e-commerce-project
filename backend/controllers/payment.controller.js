
import { Cart } from "../models/cart.model.js";
import axios from "axios";
import { Order } from "../models/order.model.js";

// const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || "live_secret_key_68791341fdd94846a146f0457ff7b455";
const KHALTI_BASE_URL = "https://dev.khalti.com/api/v2";

const khaltiHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Key ${KHALTI_SECRET_KEY}`
};

// INITIATE PAYMENT
export const khaltiPayment = async (req, res) => {
    try {
        if (!KHALTI_SECRET_KEY) {
            return res.status(500).json({
                success: false,
                message: "Khalti secret key is missing."
            });
        }

        const userId = req.user._id;
        const cart = await Cart.findOne({ userId });

        if (!cart || !cart.items?.length) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty."
            });
        }

        const amountInPaisa = Math.round(cart.totalAmount * 100);

        if (!Number.isFinite(amountInPaisa) || amountInPaisa < 1000) {
            return res.status(400).json({
                success: false,
                message: "Payment amount must be at least NPR 10."
            });
        }

        const purchaseOrderId =
            `ORDER_${userId}_${Date.now()}`;

        const payload = {
            return_url: "http://localhost:5173/paymentsuccess",
            website_url: "http://localhost:5173",
            amount: amountInPaisa,
            purchase_order_id: purchaseOrderId,
            purchase_order_name: "GadgetHub Order",
            customer_info: {
                name: req.user.name || "Customer",
                email: req.user.email || "customer@example.com",
                phone: "9800000001"
            }
        };

        const response = await axios.post(
            `${KHALTI_BASE_URL}/epayment/initiate/`,
            payload,
            {
                headers: khaltiHeaders,
                timeout: 30000
            }
        );

        return res.status(200).json({
            success: true,
            data: response.data
        });

    } catch (error) {
        console.error("Khalti initiation error:", {
            code: error.code,
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(
            error.response?.status ||
            (error.code === "ETIMEDOUT" ||
             error.code === "ECONNABORTED" ? 503 : 500)
        ).json({
            success: false,
            message: "Payment initiation failed.",
            error: error.response?.data?.detail ||
                   error.response?.data?.message ||
                   error.message
        });
    }
};

// VERIFY PAYMENT AND CREATE ORDER
export const verifyKhaltiPayment = async (req, res) => {
    try {
        if (!KHALTI_SECRET_KEY) {
            return res.status(500).json({
                success: false,
                message: "Khalti secret key is missing."
            });
        }

        const { pidx } = req.body;
        const userId = req.user._id;

        if (!pidx) {
            return res.status(400).json({
                success: false,
                message: "Payment reference is missing."
            });
        }

        const existingOrder = await Order.findOne({ pidx });

        if (existingOrder) {
            if (existingOrder.userId.toString() !== userId.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid payment reference."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Order already saved.",
                order: existingOrder
            });
        }

        const response = await axios.post(
            `${KHALTI_BASE_URL}/epayment/lookup/`,
            { pidx },
            {
                headers: khaltiHeaders,
                timeout: 30000
            }
        );

        const result = response.data;

        if (result.status !== "Completed") {
            return res.status(400).json({
                success: false,
                message: `Payment status: ${result.status}`
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart || !cart.items?.length) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty. Contact support to reconcile this payment."
            });
        }

        const expectedAmount = Math.round(cart.totalAmount * 100);

        if (Number(result.total_amount) !== expectedAmount) {
            return res.status(400).json({
                success: false,
                message: "Payment amount does not match."
            });
        }

        const order = await Order.create({
            userId,
            items: cart.items.map(item => ({
                productId: item.productId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image
            })),
            totalAmount: cart.totalAmount,
            paymentMethod: "Khalti",
            paymentStatus: "Paid",
            pidx
        });

        // await cart.clearCart();
        const amountInPaisa = Math.round(cart.totalAmount * 100);

        return res.status(200).json({
            success: true,
            message: "Payment verified and order saved.",
            order
        });

    } catch (error) {
        console.error("Payment verification error:", {
            code: error.code,
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(error.response?.status || 500).json({
            success: false,
            message: "Payment verification failed.",
            error: error.response?.data?.detail ||
                   error.response?.data?.message ||
                   error.message
        });
    }
};
