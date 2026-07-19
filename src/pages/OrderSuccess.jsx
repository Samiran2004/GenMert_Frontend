import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, Package, MapPin, Truck } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const orderId = new URLSearchParams(location.search).get("orderId");
    if (!orderId) {
      navigate("/my-orders");
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await api.get("/orders/my-orders");
        const foundOrder = res.data.find((o) => o._id === orderId);
        setOrder(foundOrder);
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [location, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="text-center mt-20">
          <h2 className="text-2xl font-semibold">Order not found</h2>
          <button className="btn btn-primary mt-5" onClick={() => navigate("/my-orders")}>
            View All Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="card bg-base-100 shadow-lg p-8 text-center mb-8">
          <div className="flex justify-center mb-4">
            <CheckCircle size={64} className="text-success" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-lg text-base-content/70 mb-4">
            Thank you for your purchase. Your order has been confirmed.
          </p>
          <p className="text-sm text-base-content/60">
            Order ID: <span className="font-mono font-bold">{order._id}</span>
          </p>
        </div>

        {/* Order Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Shipping Address */}
          <div className="card bg-base-100 shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={20} className="text-primary" />
              <h2 className="text-lg font-bold">Shipping Address</h2>
            </div>
            {order.shippingAddress ? (
              <div className="space-y-1 text-sm">
                <p className="font-semibold">{order.shippingAddress.label}</p>
                <p>{order.shippingAddress.line1}</p>
                {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.zip}
                </p>
                <p>{order.shippingAddress.country}</p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            ) : (
              <p className="text-base-content/60">No address provided</p>
            )}
          </div>

          {/* Delivery Status */}
          <div className="card bg-base-100 shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <Truck size={20} className="text-primary" />
              <h2 className="text-lg font-bold">Delivery Status</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-base-content/70">Status</p>
                <p className="font-semibold capitalize">
                  <span className={`badge ${order.deliveryStatus === "Pending" ? "badge-warning" : "badge-success"}`}>
                    {order.deliveryStatus || "Pending"}
                  </span>
                </p>
              </div>
              {order.trackingNumber && (
                <div>
                  <p className="text-sm text-base-content/70">Tracking Number</p>
                  <p className="font-mono font-bold">{order.trackingNumber}</p>
                </div>
              )}
              {order.estimatedDeliveryDate && (
                <div>
                  <p className="text-sm text-base-content/70">Estimated Delivery</p>
                  <p className="font-semibold">
                    {new Date(order.estimatedDeliveryDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="card bg-base-100 shadow-md p-6 mb-8">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Package size={20} className="text-primary" />
            Order Items
          </h2>
          <div className="space-y-4">
            {order.items?.map((item) => (
              <div key={item._id} className="flex gap-4 pb-4 border-b last:border-b-0">
                <img
                  src={item.product?.image ? (item.product.image.startsWith("http") ? item.product.image : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${item.product.image}`) : "/no-image.png"}
                  alt={item.product?.name}
                  className="w-20 h-20 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.product?.name}</h3>
                  {item.color && (
                    <p className="text-sm text-base-content/70">
                      Color: <span className="badge badge-sm badge-secondary">{item.color}</span>
                    </p>
                  )}
                  <p className="text-sm text-base-content/70">Quantity: {item.quantity}</p>
                  <p className="font-semibold">₹{item.product?.price * item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="card bg-base-100 shadow-md p-6 mb-8">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{order.totalAmount}</span>
            </div>
            <div className="border-t pt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-primary">₹{order.totalAmount}</span>
              </div>
            </div>
            <div className="border-t pt-3">
              <p className="text-sm text-base-content/70">
                Payment Method: <span className="font-semibold capitalize">{order.paymentMethod}</span>
              </p>
              <p className="text-sm text-base-content/70">
                Payment Status: <span className="font-semibold capitalize">{order.paymentStatus}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <button className="btn btn-primary" onClick={() => navigate("/my-orders")}>
            View All Orders
          </button>
          <button className="btn btn-outline" onClick={() => navigate("/home")}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
