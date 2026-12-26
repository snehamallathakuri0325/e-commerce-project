import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await axios.get("/orders/my-orders", {
                    withCredentials: true
                });

                if (response.data.success) {
                    setOrders(response.data.orders);
                }
            } catch (error) {
                console.error("Fetch orders error:", error);
                toast.error("Failed to load your orders");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return <div className="text-center py-10">Loading orders...</div>;
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold mb-8">My Orders</h1>

            {orders.length === 0 ? (
                <div className="text-center py-16">
                    <h2 className="text-xl font-semibold">No orders yet</h2>
                    <p className="text-gray-500 mt-2">
                        Your purchase history will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div
                            key={order._id}
                            className="border rounded-xl p-5 shadow-sm"
                        >
                            <div className="flex flex-wrap justify-between gap-3 mb-4">
                                <div>
                                    <h2 className="font-semibold">
                                        Order #{order._id.slice(-8)}
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </p>
                                </div>

                                <span className="text-green-600 font-semibold">
                                    {order.paymentStatus}
                                </span>
                            </div>

                            <div className="space-y-4">
                                {order.items.map((item, index) => (
                                    <div
                                        key={item._id || index}
                                        className="flex items-center gap-4"
                                    >
                                        <img
                                            src={
                                                item.image
                                                    ? item.image.startsWith("http")
                                                        ? item.image
                                                        : `http://localhost:8000${item.image}`
                                                    : "https://placehold.co/60x60"
                                            }
                                            alt={item.name}
                                            className="w-16 h-16 object-cover rounded"
                                        />

                                        <div className="flex-1">
                                            <h3 className="font-medium">
                                                {item.name}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Quantity: {item.quantity}
                                            </p>
                                        </div>

                                        <p className="font-medium">
                                            NPR {item.price * item.quantity}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t mt-5 pt-4 flex justify-between">
                                <span className="font-semibold">Total Amount</span>
                                <span className="font-bold">
                                    NPR {order.totalAmount}
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-2">
                                Payment Method: {order.paymentMethod}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}