import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { MapPin, CreditCard, Truck, AlertCircle } from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { clearCart } from "../redux/slices/cartSlice";

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart.items);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const [addressForm, setAddressForm] = useState({
    label: "Home",
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    phone: "",
  });

  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  useEffect(() => {
    if (!authUser) {
      navigate("/login");
      return;
    }
    fetchAddresses();
  }, [authUser, navigate]);

  const fetchAddresses = async () => {
    try {
      const res = await api.get("/profile");
      setAddresses(res.data.addresses || []);
      const defaultAddr = (res.data.addresses || []).find((a) => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr._id);
      }
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
      toast.error("Failed to load addresses");
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.line1 || !addressForm.city || !addressForm.zip || !addressForm.country) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setIsAddingAddress(true);
      const res = await api.post("/profile/addresses", addressForm);
      setAddresses(res.data.addresses);
      if (res.data.addresses.length === 1) {
        setSelectedAddressId(res.data.addresses[0]._id);
      }
      setAddressForm({
        label: "Home",
        line1: "",
        line2: "",
        city: "",
        state: "",
        zip: "",
        country: "India",
        phone: "",
      });
      setShowAddressForm(false);
      toast.success("Address added successfully");
    } catch (error) {
      console.error("Failed to add address:", error);
      toast.error(error.response?.data?.message || "Failed to add address");
    } finally {
      setIsAddingAddress(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    if (!selectedAddressId) {
      toast.error("Please select a shipping address");
      return;
    }

    const selectedAddr = addresses.find((a) => a._id === selectedAddressId);

    try {
      setLoading(true);

      if (paymentMethod === "Razorpay") {
        const res = await loadRazorpayScript();
        if (!res) {
          toast.error("Razorpay SDK failed to load");
          return;
        }

        const { data } = await api.post("/orders/razorpay/create", {
          items: cartItems,
          totalAmount: total,
        });

        if (!data.order) {
          toast.error("Failed to create order");
          return;
        }

        const options = {
          key: data.key_id,
          amount: data.order.amount,
          currency: data.order.currency,
          name: "GenMart",
          description: "Order Payment",
          order_id: data.order.id,
          handler: async function (response) {
            try {
              const verifyRes = await api.post("/orders/razorpay/verify", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: cartItems,
                totalAmount: total,
                shippingAddress: selectedAddr,
              });

              toast.success("Payment successful!");
              dispatch(clearCart());
              navigate(`/order-success?orderId=${verifyRes.data.order._id}`);
            } catch (error) {
              console.error(error);
              toast.error(error.response?.data?.message || "Payment verification failed");
            }
          },
          prefill: {
            name: authUser.name,
            email: authUser.email,
            contact: authUser.phone,
          },
          theme: { color: "#3399cc" },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      } else {
        // COD Order
        const res = await api.post("/orders", {
          items: cartItems,
          totalAmount: total,
          shippingAddress: selectedAddr,
          paymentMethod: "COD",
        });

        toast.success("Order placed successfully!");
        dispatch(clearCart());
        navigate(`/order-success?orderId=${res.data.order._id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Checkout Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address Section */}
            <motion.div
              className="card bg-base-100 shadow-md p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={22} className="text-primary" />
                <h2 className="text-xl font-bold">Shipping Address</h2>
              </div>

              {addresses.length === 0 ? (
                <div className="alert alert-warning mb-4">
                  <AlertCircle size={20} />
                  <span>No addresses saved. Please add a shipping address.</span>
                </div>
              ) : (
                <div className="space-y-3 mb-4">
                  {addresses.map((address) => (
                    <label key={address._id} className="flex gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-base-200 transition"
                      style={{
                        borderColor: selectedAddressId === address._id ? "var(--color-primary)" : "var(--color-base-300)",
                      }}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={address._id}
                        checked={selectedAddressId === address._id}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="radio radio-primary mt-1"
                      />
                      <div className="flex-1">
                        <p className="font-semibold">{address.label}</p>
                        <p className="text-sm text-base-content/70">
                          {address.line1}
                          {address.line2 && `, ${address.line2}`}
                        </p>
                        <p className="text-sm text-base-content/70">
                          {address.city}, {address.state} {address.zip}, {address.country}
                        </p>
                        <p className="text-sm text-base-content/70">Phone: {address.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {!showAddressForm ? (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="btn btn-outline btn-sm w-full"
                >
                  + Add New Address
                </button>
              ) : (
                <form onSubmit={handleAddAddress} className="space-y-3 border-t pt-4 mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Label (e.g., Home, Office)"
                      value={addressForm.label}
                      onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Address Line 1 *"
                    value={addressForm.line1}
                    onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                    className="input input-bordered input-sm w-full"
                  />
                  <input
                    type="text"
                    placeholder="Address Line 2"
                    value={addressForm.line2}
                    onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                    className="input input-bordered input-sm w-full"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="City *"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Zip Code *"
                      value={addressForm.zip}
                      onChange={(e) => setAddressForm({ ...addressForm, zip: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                    <input
                      type="text"
                      placeholder="Country *"
                      value={addressForm.country}
                      onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                      className="input input-bordered input-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="btn btn-primary btn-sm flex-1" disabled={isAddingAddress}>
                      {isAddingAddress ? "Adding..." : "Add Address"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="btn btn-ghost btn-sm flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>

            {/* Payment Method Section */}
            <motion.div
              className="card bg-base-100 shadow-md p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <CreditCard size={22} className="text-primary" />
                <h2 className="text-xl font-bold">Payment Method</h2>
              </div>

              <div className="space-y-3">
                <label className="flex gap-3 p-4 border-2 border-base-300 rounded-lg cursor-pointer hover:bg-base-200 transition"
                  style={{
                    borderColor: paymentMethod === "COD" ? "var(--color-primary)" : "var(--color-base-300)",
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="radio radio-primary mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">Cash on Delivery</p>
                    <p className="text-sm text-base-content/70">Pay when you receive the order</p>
                  </div>
                </label>

                <label className="flex gap-3 p-4 border-2 border-base-300 rounded-lg cursor-pointer hover:bg-base-200 transition"
                  style={{
                    borderColor: paymentMethod === "Razorpay" ? "var(--color-primary)" : "var(--color-base-300)",
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="Razorpay"
                    checked={paymentMethod === "Razorpay"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="radio radio-primary mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">Razorpay</p>
                    <p className="text-sm text-base-content/70">Pay securely online with Razorpay</p>
                  </div>
                </label>
              </div>
            </motion.div>

            {/* Delivery Estimate */}
            <motion.div
              className="card bg-base-100 shadow-md p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Truck size={22} className="text-primary" />
                <h2 className="text-xl font-bold">Delivery Estimate</h2>
              </div>
              <div className="bg-base-200 p-4 rounded-lg">
                <p className="text-sm text-base-content/70">Estimated delivery in</p>
                <p className="text-2xl font-bold text-primary">5-7 Business Days</p>
                <p className="text-xs text-base-content/60 mt-2">Delivery time may vary based on your location</p>
              </div>
            </motion.div>
          </div>

          {/* Order Summary Sidebar */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="card bg-base-100 shadow-md p-6 sticky top-20 space-y-4">
              <h2 className="text-lg font-bold">Order Summary</h2>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.cartItemId || item._id} className="flex justify-between text-sm pb-2 border-b">
                    <div className="flex-1">
                      <p className="font-medium truncate">{item.name}</p>
                      {item.color && <p className="text-xs text-base-content/60">{item.color}</p>}
                      <p className="text-xs text-base-content/60">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>

              <div className="border-t space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-success">FREE</span>
                </div>
                <div className="divider my-2"></div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading || cartItems.length === 0 || !selectedAddressId}
                className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Place Order"}
              </button>

              <button
                onClick={() => navigate("/cart")}
                className="btn btn-outline btn-sm w-full"
                disabled={loading}
              >
                Back to Cart
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
