import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "./redux/slices/cartSlice";
import { fetchWishlist } from "./redux/slices/wishlistSlice";


// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Landing from "./pages/Landing";

import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import CollaborativeRoom from "./pages/CollaborativeRoom";
import CollaborativePaymentSuccess from "./pages/CollaborativePaymentSuccess";
import OrderSuccess from "./pages/OrderSuccess";

import AddProduct from "./pages/AddProduct";
import AdminProducts from "./pages/AdminProducts";


// Components
import ProtectedRoute from "./components/ProtectedRoute";
import SplashScreen from "./components/SplashScreen";


export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token) || localStorage.getItem("token");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }
  }, [dispatch, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(false);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, []);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <div data-theme="dark" className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">

      <BrowserRouter>

        <Routes>


          {/* Public Routes */}
          <Route
            path="/"
            element={<Landing />}
          />

          <Route
            path="/home"
            element={<Home />}
          />

          <Route
            path="/product/:id"
            element={<ProductDetail />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/signup"
            element={<Signup />}
          />


          {/* Protected User Routes */}

          <Route
            path="/cart"
            element={

              <ProtectedRoute>

                <Cart />

              </ProtectedRoute>

            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />

          <Route
            path="/collaborative"
            element={
              <ProtectedRoute>
                <CollaborativeRoom />
              </ProtectedRoute>
            }
          />

          <Route
            path="/collaborative/payment-success"
            element={
              <ProtectedRoute>
                <CollaborativePaymentSuccess />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/order-success"
            element={
              <ProtectedRoute>
                <OrderSuccess />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/add-product"
            element={

              <ProtectedRoute>

                <AddProduct />

              </ProtectedRoute>

            }
          />

          <Route
            path="/admin/edit-product/:id"
            element={

              <ProtectedRoute>

                <AddProduct />

              </ProtectedRoute>

            }
          />

          <Route
            path="/admin/products"
            element={

              <ProtectedRoute>

                <AdminProducts />

              </ProtectedRoute>

            }
          />


          {/* Invalid Routes */}
          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />

        </Routes>

      </BrowserRouter>

    </div>

  );

}