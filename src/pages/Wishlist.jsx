import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Trash2, ShoppingCart } from "lucide-react";
import { toast } from "react-hot-toast";
import { useState } from "react";
import Navbar from "../components/Navbar";
import { addToCartAsync } from "../redux/slices/cartSlice";
import { removeFromWishlistAsync } from "../redux/slices/wishlistSlice";

export default function Wishlist() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items || []);
  const authUser = useSelector((state) => state.auth.user);
  const [loadingIds, setLoadingIds] = useState(new Set());

  const formatImage = (image) => {
    if (!image) return "/no-image.png";
    return image.startsWith("http") ? image : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${image}`;
  };

  const handleAddToCart = async (product) => {
    if (!authUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    try {
      setLoadingIds(prev => new Set(prev).add(product._id));
      await dispatch(addToCartAsync({ product, quantity: 1 })).unwrap();
      toast.success("Added to cart");
    } catch (error) {
      toast.error(error?.message || "Failed to add item");
    } finally {
      setLoadingIds(prev => {
        const next = new Set(prev);
        next.delete(product._id);
        return next;
      });
    }
  };

  const handleRemove = async (productId) => {
    try {
      setLoadingIds(prev => new Set(prev).add(productId));
      await dispatch(removeFromWishlistAsync(productId)).unwrap();
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error(error?.message || "Failed to remove item");
    } finally {
      setLoadingIds(prev => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="mx-auto max-w-7xl p-5">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <button className="btn btn-ghost" onClick={() => navigate("/home")}>Continue Shopping</button>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="mt-20 text-center">
            <h2 className="text-2xl font-semibold">No favorites saved yet</h2>
            <button className="btn btn-primary mt-5" onClick={() => navigate("/home")}>Browse Products</button>
          </div>
        ) : (
          <div className="space-y-4">
            {wishlistItems.map((item) => (
              <div key={item._id} className="card bg-base-100 shadow-md p-4">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <img src={formatImage(item.image)} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                    <div>
                      <h2 className="text-lg font-semibold">{item.name}</h2>
                      <p>₹{item.price}</p>
                      <p>Stock: {item.stock}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      className="btn btn-primary btn-sm disabled:opacity-50" 
                      disabled={loadingIds.has(item._id)}
                      onClick={() => handleAddToCart(item)}
                    >
                      <ShoppingCart size={16} />
                      {loadingIds.has(item._id) ? "Adding..." : "Add To Cart"}
                    </button>
                    <button 
                      className="btn btn-error btn-sm disabled:opacity-50" 
                      disabled={loadingIds.has(item._id)}
                      onClick={() => handleRemove(item._id)}
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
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
