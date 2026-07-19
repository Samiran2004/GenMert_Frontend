import { useEffect, useState } from "react";
import { Truck, MapPin, CreditCard } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/orders/my-orders");
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  const formatImage = (image) => {
    if (!image) return "/no-image.png";
    return image.startsWith("http") ? image : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${image}`;
  };

  const getDeliveryStatusBadge = (status) => {
    const statusMap = {
      Pending: "badge-warning",
      Processing: "badge-info",
      Dispatched: "badge-primary",
      Delivered: "badge-success",
      Cancelled: "badge-error",
    };
    return statusMap[status] || "badge-neutral";
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="card bg-base-100 p-6 text-center">
            <p className="text-lg">No orders yet. Start shopping!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="card bg-base-100 shadow-lg overflow-hidden">
                {/* Order Header */}
                <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 border-b border-base-300">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-base-content/70 mb-1">Order ID</p>
                      <p className="font-mono font-bold text-sm">{order._id.slice(-8)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-base-content/70 mb-1">Order Date</p>
                      <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-base-content/70 mb-1">Total Amount</p>
                      <p className="text-2xl font-bold text-primary">₹{order.totalAmount}</p>
                    </div>
                  </div>
                </div>

                {/* Order Content */}
                <div className="p-6 space-y-6">
                  {/* Delivery Status */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-start gap-3">
                      <Truck size={20} className="text-primary mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-base-content/60 font-semibold">Delivery Status</p>
                        <p className={`badge ${getDeliveryStatusBadge(order.deliveryStatus)} font-semibold mt-1`}>
                          {order.deliveryStatus || "Pending"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-base-content/60 font-semibold">Payment Method</p>
                      <p className="font-semibold text-sm mt-1 capitalize">{order.paymentMethod}</p>
                    </div>

                    <div>
                      <p className="text-xs text-base-content/60 font-semibold">Payment Status</p>
                      <p className={`badge ${order.paymentStatus === "Paid" ? "badge-success" : "badge-warning"} font-semibold mt-1`}>
                        {order.paymentStatus}
                      </p>
                    </div>

                    {order.trackingNumber && (
                      <div>
                        <p className="text-xs text-base-content/60 font-semibold">Tracking</p>
                        <p className="font-mono text-xs font-bold mt-1">{order.trackingNumber}</p>
                      </div>
                    )}
                  </div>

                  {/* Shipping Address */}
                  {order.shippingAddress && (
                    <div className="bg-base-200 p-4 rounded-lg">
                      <div className="flex items-start gap-3">
                        <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold">{order.shippingAddress.label}</p>
                          <p className="text-sm text-base-content/70">{order.shippingAddress.line1}</p>
                          {order.shippingAddress.line2 && (
                            <p className="text-sm text-base-content/70">{order.shippingAddress.line2}</p>
                          )}
                          <p className="text-sm text-base-content/70">
                            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                            {order.shippingAddress.zip}
                          </p>
                          <p className="text-sm text-base-content/70">{order.shippingAddress.country}</p>
                          {order.shippingAddress.phone && (
                            <p className="text-sm text-base-content/70">Phone: {order.shippingAddress.phone}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div>
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <CreditCard size={18} className="text-primary" />
                      Order Items
                    </h3>
                    <div className="grid gap-4">
                      {order.items.map((it) => (
                        <div
                          key={it.product._id}
                          className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-base-200 rounded-lg p-4"
                        >
                          <img
                            src={formatImage(it.product.image)}
                            alt={it.product.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <div className="font-semibold text-lg">
                              {it.product.name}
                              {it.color && (
                                <span className="badge badge-sm badge-secondary font-semibold ml-2">
                                  {it.color}
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-base-content/70 mt-1">
                              Price: ₹{it.product.price} × Qty: {it.quantity}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-base-content/70">Item Total</p>
                            <p className="text-lg font-bold text-primary">
                              ₹{it.product.price * it.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
