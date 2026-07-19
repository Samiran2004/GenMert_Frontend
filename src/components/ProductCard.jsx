import { useState, useEffect } from "react";
import {
  useDispatch,
  useSelector,
} from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";

import {
  addToCartAsync,
  updateCartQuantity,
  removeFromCartAsync,
} from "../redux/slices/cartSlice";

import {
  addToWishlistAsync,
  removeFromWishlistAsync,
} from "../redux/slices/wishlistSlice";

import {
  Pencil,
  Trash2,
  Minus,
  Plus,
  Heart,
} from "lucide-react";

export default function ProductCard({

  product,
  isAdmin,
  onEdit,
  onDelete,

}) {

  const dispatch =
    useDispatch();

  const navigate = useNavigate();

  const authUser = useSelector((state) => state.auth.user);

  const cartItems =
    useSelector(
      (state) =>
        state.cart.items
    );

  const wishlistItems = useSelector((state) => state.wishlist.items || []);

  const [selectedColor, setSelectedColor] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isToggglingWishlist, setIsTogglingWishlist] = useState(false);

  useEffect(() => {
    if (product?.colors?.length > 0) {
      // Handle both old string format and new object format
      const firstColor = product.colors[0];
      setSelectedColor(typeof firstColor === 'string' ? firstColor : firstColor?.name || '');
    }
  }, [product]);

  const cartItem =
    cartItems.find(
      (item) =>
        item._id === product._id && (item.color || "") === (selectedColor?.name || selectedColor || "")
    );

  const isWishlisted = wishlistItems.some(
    (item) =>
      item._id === product._id
  );

  const handleWishlistToggle = async () => {
    console.log("❤️ [WISHLIST TOGGLE] Starting...", {
      productId: product._id,
      productName: product.name,
      isWishlisted,
      authUser: !!authUser,
    });

    if (!authUser) {
      console.warn("⚠️ [WISHLIST TOGGLE] Not logged in");
      toast.error("Please login to save favorites");
      navigate("/login");
      return;
    }

    try {
      setIsTogglingWishlist(true);
      console.log("🔄 [WISHLIST TOGGLE] Dispatching...", {
        action: isWishlisted ? "remove" : "add",
      });

      if (isWishlisted) {
        console.log("💔 [WISHLIST TOGGLE] Removing from wishlist");
        await dispatch(removeFromWishlistAsync(product._id)).unwrap();
        console.log("✅ [WISHLIST TOGGLE] Removed successfully");
        toast.success("Removed from wishlist");
      } else {
        console.log("❤️ [WISHLIST TOGGLE] Adding to wishlist");
        await dispatch(addToWishlistAsync(product._id)).unwrap();
        console.log("✅ [WISHLIST TOGGLE] Added successfully");
        toast.success("Saved to wishlist");
      }
    } catch (error) {
      console.error("❌ [WISHLIST TOGGLE] Error", {
        error: error.message,
        errorData: error,
      });
      toast.error(error?.message || "Failed to update wishlist");
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const getSelectedColorImage = () => {
    if (!selectedColor || !product.colors) return null;
    const colorObj = product.colors.find(
      (c) => (typeof c === "string" ? c : c?.name) === selectedColor
    );
    return colorObj?.image || null;
  };

  const getSelectedColorPrice = () => {
    if (!selectedColor || !product.colors) return null;
    const colorObj = product.colors.find(
      (c) => (typeof c === "string" ? c : c?.name) === selectedColor
    );
    return colorObj?.price || null;
  };

  const activeImage = getSelectedColorImage() || product.image;
  const activePrice = getSelectedColorPrice() || product.price;

  const imageUrl =
    activeImage
      ? (
          activeImage.startsWith(
            "http"
          )
            ? activeImage
            : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${activeImage}`
        )
      : "/no-image.png";

  return (

    <div className="card bg-base-100 shadow-xl relative overflow-hidden">

      <figure className="relative cursor-pointer group" onClick={() => !isAdmin && navigate(`/product/${product._id}`)}>

        {!isAdmin && (
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleWishlistToggle();
            }}
            disabled={isToggglingWishlist}
            whileTap={{ scale: 0.86 }}
            whileHover={{ scale: 1.08 }}
            className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-slate-950/75 text-white shadow-lg shadow-black/25 backdrop-blur-xl transition hover:border-fuchsia-400/40 disabled:opacity-50"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              size={18}
              className={`transition-all duration-300 ${isWishlisted ? "text-fuchsia-400" : "text-white/85"}`}
              fill={isWishlisted ? "currentColor" : "none"}
            />
          </motion.button>
        )}

        <img
          src={imageUrl}
          alt={product.name}
          className="h-56 w-full object-cover group-hover:opacity-90 transition-opacity"
        />

      </figure>

      <div className="card-body">

        <h2 className="card-title">
          {product.name}
        </h2>

        <p>
          ₹{activePrice}
        </p>

        {product.colors && product.colors.length > 0 && (
          <div className="flex flex-col gap-1 my-2">
            <span className="text-xs font-semibold opacity-75">Available Colors:</span>
            <div className="flex flex-wrap gap-1">
              {product.colors.map((c, idx) => {
                const colorName = typeof c === 'string' ? c : c?.name || '';
                const isSelected = selectedColor === colorName;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedColor(colorName)}
                    className={`px-2.5 py-0.5 text-xs rounded-full border transition-all ${
                      isSelected
                        ? "border-primary bg-primary text-primary-content font-bold shadow-sm"
                        : "border-base-300 bg-base-200 hover:border-base-content text-base-content/80"
                    }`}
                  >
                    {colorName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p>
          Stock: {product.stock}
        </p>

        {isAdmin ? (

          <div className="flex gap-3 mt-3">

            <button
              onClick={onEdit}
              className="btn btn-warning btn-sm"
            >
              <Pencil size={16} />
            </button>

            <button
              onClick={onDelete}
              className="btn btn-error btn-sm"
            >
              <Trash2 size={16} />
            </button>

          </div>

        ) : (

          <div className="mt-3">

            {!cartItem ? (
              <button
                className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isAddingToCart}
                onClick={async () => {
                  console.log("🛒 [ADD TO CART CLICK]", {
                    productId: product._id,
                    productName: product.name,
                    selectedColor,
                    authUser: !!authUser,
                  });

                  if (!authUser) {
                    console.warn("⚠️ [ADD TO CART] Not logged in");
                    toast.error("Please login first");
                    navigate("/login");
                    return;
                  }
                  
                  if (product.stock < 1) {
                    console.warn("⚠️ [ADD TO CART] Out of stock");
                    toast.error("Out of stock");
                    return;
                  }

                  try {
                    setIsAddingToCart(true);

                    console.log("🔍 [ADD TO CART] Finding color object", {
                      selectedColor,
                      availableColors: product.colors,
                    });

                    // Find the color object if using new format
                    const colorObj = product.colors?.find(c => (typeof c === 'string' ? c : c?.name) === selectedColor);
                    const colorImage = typeof colorObj === 'object' ? colorObj?.image : '';

                    console.log("🎨 [ADD TO CART] Color resolved", {
                      colorObj,
                      colorImage: colorImage || "(none)",
                    });

                    const payload = { product, quantity: 1, color: selectedColor, colorImage };

                    console.log("📦 [ADD TO CART] Dispatching with payload", payload);
                    
                    await dispatch(
                      addToCartAsync(payload)
                    ).unwrap();

                    console.log("✅ [ADD TO CART] Success!");
                    toast.success("Added to Cart");
                  } catch (error) {
                    console.error("❌ [ADD TO CART] Error", {
                      error: error.message,
                      errorData: error,
                    });
                    toast.error(error?.message || "Failed to add to cart");
                  } finally {
                    setIsAddingToCart(false);
                  }
                }}
              >
                {isAddingToCart ? "Adding..." : "Add To Cart"}
              </button>

            ) : (

              <div className="flex items-center justify-center gap-3">

                <button
                  className="btn btn-sm disabled:opacity-50"
                  disabled={isAddingToCart}
                  onClick={async () => {
                    try {
                      setIsAddingToCart(true);
                      const cartItemId = cartItem.cartItemId || cartItem._id;
                      const newQty = cartItem.quantity - 1;
                      if (newQty <= 0) {
                        await dispatch(removeFromCartAsync({ cartItemId })).unwrap();
                        toast.success("Removed from cart");
                      } else {
                        await dispatch(updateCartQuantity({ cartItemId, quantity: newQty })).unwrap();
                      }
                    } catch (error) {
                      toast.error(error?.message || "Failed to update quantity");
                    } finally {
                      setIsAddingToCart(false);
                    }
                  }}
                >
                  <Minus size={16} />
                </button>

                <span className="font-bold">{cartItem.quantity}</span>

                <button
                  className="btn btn-sm disabled:opacity-50"
                  disabled={isAddingToCart}
                  onClick={async () => {
                    try {
                      setIsAddingToCart(true);
                      const cartItemId = cartItem.cartItemId || cartItem._id;
                      await dispatch(updateCartQuantity({ cartItemId, quantity: cartItem.quantity + 1 })).unwrap();
                    } catch (error) {
                      toast.error(error?.message || "Failed to update quantity");
                    } finally {
                      setIsAddingToCart(false);
                    }
                  }}
                >
                  <Plus size={16} />
                </button>

              </div>

            )}

          </div>

        )}

      </div>

    </div>

  );

}