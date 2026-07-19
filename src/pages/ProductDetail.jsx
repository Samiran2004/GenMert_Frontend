import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ShoppingCart, Share2, Minus, Plus, Loader } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { addToCartAsync } from "../redux/slices/cartSlice";
import { addToWishlistAsync, removeFromWishlistAsync } from "../redux/slices/wishlistSlice";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth.user);
  const wishlistItems = useSelector((state) => state.wishlist.items || []);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  const isWishlisted = wishlistItems.some((item) => item._id === id);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
      
      // Set initial selections
      let initialColorImage = "";
      if (res.data?.colors?.length > 0) {
        const firstColor = res.data.colors[0];
        const colorName = typeof firstColor === 'string' ? firstColor : firstColor?.name;
        setSelectedColor(colorName);
        initialColorImage = typeof firstColor === 'object' ? firstColor?.image : "";
      }
      
      if (res.data?.sizes?.length > 0) {
        setSelectedSize(res.data.sizes[0]);
      }

      // Set main image
      if (initialColorImage) {
        setMainImage(initialColorImage);
      } else if (res.data?.images?.length > 0) {
        setMainImage(res.data.images[0]);
      } else if (res.data?.image) {
        setMainImage(res.data.image);
      }
    } catch (error) {
      toast.error("Failed to load product");
      navigate("/home");
    } finally {
      setLoading(false);
    }
  };

  const formatImageUrl = (image) => {
    if (!image) return "/no-image.png";
    return image.startsWith("http") ? image : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${image}`;
  };

  const handleAddToCart = async () => {
    if (!authUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    if (product.stock < quantity) {
      toast.error("Not enough stock available");
      return;
    }

    try {
      setIsAddingToCart(true);
      const colorObj = product.colors?.find(
        (c) => (typeof c === "string" ? c : c?.name) === selectedColor
      );
      const colorImage = typeof colorObj === "object" ? colorObj?.image : "";

      await dispatch(
        addToCartAsync({
          product,
          quantity,
          color: selectedColor,
          colorImage,
        })
      ).unwrap();
      toast.success("Added to Cart");
      setQuantity(1);
    } catch (error) {
      toast.error(error?.message || "Failed to add to cart");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!authUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    if (product.stock < quantity) {
      toast.error("Not enough stock available");
      return;
    }

    try {
      setIsAddingToCart(true);
      const colorObj = product.colors?.find(
        (c) => (typeof c === "string" ? c : c?.name) === selectedColor
      );
      const colorImage = typeof colorObj === "object" ? colorObj?.image : "";

      await dispatch(
        addToCartAsync({
          product,
          quantity,
          color: selectedColor,
          colorImage,
        })
      ).unwrap();
      setQuantity(1);
      navigate("/checkout");
    } catch (error) {
      toast.error(error?.message || "Failed to proceed");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!authUser) {
      toast.error("Please login to save favorites");
      navigate("/login");
      return;
    }

    try {
      setIsTogglingWishlist(true);
      if (isWishlisted) {
        await dispatch(removeFromWishlistAsync(id)).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await dispatch(addToWishlistAsync(id)).unwrap();
        toast.success("Saved to wishlist");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update wishlist");
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleShareProduct = () => {
    const productUrl = `${window.location.origin}/product/${product._id}`;
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out ${product.name}`,
        url: productUrl,
      });
    } else {
      navigator.clipboard.writeText(productUrl);
      toast.success("Product link copied to clipboard");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <Loader className="animate-spin" size={40} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="text-center mt-20">
          <h2 className="text-2xl font-semibold">Product not found</h2>
          <button className="btn btn-primary mt-5" onClick={() => navigate("/home")}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const getSelectedColorPrice = () => {
    if (!selectedColor || !product?.colors) return null;
    const colorObj = product.colors.find(
      (c) => (typeof c === "string" ? c : c?.name) === selectedColor
    );
    return colorObj?.price || null;
  };

  const activePrice = getSelectedColorPrice() || product.price;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - activePrice) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <button
          onClick={() => navigate("/home")}
          className="btn btn-ghost btn-sm mb-6"
        >
          ← Back to Shop
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="flex flex-col gap-4">
            {/* Main Image */}
            <div className="relative w-full bg-base-100 rounded-lg overflow-hidden">
              <img
                src={formatImageUrl(mainImage)}
                alt={product.name}
                className="w-full h-96 object-cover"
              />
              {discount > 0 && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full font-bold">
                  -{discount}%
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {product.images && product.images.length > 0 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMainImage(img)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      mainImage === img
                        ? "border-primary"
                        : "border-base-300 hover:border-base-content"
                    }`}
                  >
                    <img
                      src={formatImageUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-semibold">Available Colors:</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c, idx) => {
                    const colorName = typeof c === "string" ? c : c?.name;
                    const colorImage = typeof c === "object" ? c?.image : "";
                    const isSelected = selectedColor === colorName;

                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedColor(colorName);
                          if (colorImage) setMainImage(colorImage);
                        }}
                        className={`px-4 py-2 rounded-lg border-2 font-medium transition ${
                          isSelected
                            ? "border-primary bg-primary text-primary-content"
                            : "border-base-300 bg-base-100 hover:border-base-content"
                        }`}
                      >
                        {colorName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col gap-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
                  {product.brand && (
                    <p className="text-lg text-base-content/70">Brand: {product.brand}</p>
                  )}
                </div>
                <button
                  onClick={handleWishlistToggle}
                  disabled={isTogglingWishlist}
                  className="btn btn-circle btn-ghost disabled:opacity-50"
                >
                  <Heart
                    size={24}
                    className={isWishlisted ? "text-red-500" : ""}
                    fill={isWishlisted ? "currentColor" : "none"}
                  />
                </button>
              </div>

              {/* Rating */}
              {product.rating || product.reviews ? (
                <div className="flex items-center gap-2 mb-4">
                  <div className="rating rating-sm">
                    {[...Array(5)].map((_, i) => (
                      <input
                        key={i}
                        type="radio"
                        name={`rating-${product._id}`}
                        className="mask mask-star-2 bg-orange-400"
                        checked={i < Math.round(product.rating || 0)}
                        disabled
                      />
                    ))}
                  </div>
                  <span className="text-sm text-base-content/70">
                    {product.rating?.toFixed(1)} ({product.reviews} reviews)
                  </span>
                </div>
              ) : null}
            </div>

            <div className="flex items-baseline gap-3">
              <div className="text-3xl font-bold text-primary">₹{activePrice}</div>
              {product.originalPrice && (
                <div className="text-xl text-base-content/50 line-through">
                  ₹{product.originalPrice}
                </div>
              )}
            </div>

            {/* Stock Status */}
            <div>
              {product.stock > 0 ? (
                <div className="badge badge-lg badge-success">In Stock ({product.stock} left)</div>
              ) : (
                <div className="badge badge-lg badge-error">Out of Stock</div>
              )}
            </div>

            {/* Category and Size */}
            <div className="grid grid-cols-2 gap-4">
              {product.category && (
                <div>
                  <p className="text-sm text-base-content/70">Category</p>
                  <p className="font-semibold capitalize">{product.category}</p>
                </div>
              )}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <p className="text-sm text-base-content/70">Size</p>
                  <div className="flex gap-2 mt-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1 border-2 rounded font-medium transition ${
                          selectedSize === size
                            ? "border-primary bg-primary text-primary-content"
                            : "border-base-300 bg-base-100 hover:border-base-content"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="font-semibold">Quantity:</span>
              <div className="flex items-center gap-3 border border-base-300 rounded-lg p-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock < 1}
                  className="btn btn-sm btn-ghost"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="btn btn-sm btn-ghost"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart || product.stock < 1}
                className="btn btn-primary flex-1 disabled:opacity-50"
              >
                <ShoppingCart size={18} />
                {isAddingToCart ? "Adding..." : "Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isAddingToCart || product.stock < 1}
                className="btn btn-outline flex-1 disabled:opacity-50"
              >
                Buy Now
              </button>
              <button
                onClick={handleShareProduct}
                className="btn btn-ghost btn-square"
              >
                <Share2 size={18} />
              </button>
            </div>

            {/* Description */}
            {product.description && (
              <div className="bg-base-100 p-6 rounded-lg">
                <h3 className="font-bold mb-3">Description</h3>
                <p className="text-base-content/80 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="bg-base-100 p-6 rounded-lg">
                <h3 className="font-bold mb-4">Specifications</h3>
                <div className="space-y-3">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-base-300">
                      <span className="font-semibold capitalize">{key}</span>
                      <span className="text-base-content/70">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
