import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, Heart, UserCircle2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useState, useRef, useEffect } from "react";
import { logout } from "../redux/slices/authSlice";
import { clearWishlist } from "../redux/slices/wishlistSlice";
import { toast } from "react-hot-toast";
import logo from "../assets/GenMart-logo.png";

const navLinks = [
  { label: "Home", to: "/#home" },
  { label: "Shop", to: "/home" },
  { label: "Collaborate", to: "/collaborative" },
  { label: "Categories", to: "/#categories" },
  { label: "About", to: "/#about" },
  { label: "Contact", to: "/#contact" },
];

const genMartGold = "#d4af37";

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const authUser = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token) || localStorage.getItem("token");
  const cartItems = useSelector((state) => state.cart.items || []);
  const wishlistItems = useSelector((state) => state.wishlist.items || []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const dropdownRef = useRef(null);

  const homePath = token ? "/home" : "/";
  const isLandingPage = location.pathname === "/";
  const totalItems = cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
  const wishlistCount = wishlistItems.length;

  const isActive = (path) => {
    if (path === "/home") return location.pathname === "/home";
    const hash = path.startsWith("/#") ? path.slice(2) : "";
    if (hash) return isLandingPage && activeSection === hash;
    return location.pathname === path;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isLandingPage) return;
    const sectionIds = ["home", "categories", "about", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { threshold: 0.45, rootMargin: "-15% 0px -50% 0px" }
    );
    sectionIds.forEach((sectionId) => {
      const element = document.getElementById(sectionId);
      if (element) observer.observe(element);
    });
    if (location.hash) setActiveSection(location.hash.slice(1));
    else setActiveSection("home");
    return () => observer.disconnect();
  }, [isLandingPage, location.hash, location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearWishlist());
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const handleWishlistClick = () => {
    if (!authUser) {
      toast.error("Please login to save favorites");
      navigate("/login");
      return;
    }
    navigate("/wishlist");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link to={homePath} className="inline-flex items-center gap-2 rounded-full border border-slate-700/50 bg-slate-900/50 px-4 py-2 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:border-[#d4af37]/50">
            <img src={logo} alt="GenMart logo" className="h-14 w-auto object-contain object-position-center filter brightness-110" />
            <span className="bg-gradient-to-r from-white via-slate-100 to-[#d4af37] bg-clip-text text-lg font-bold text-transparent">GenMart</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={`${link.label}-${link.to}`}
                to={link.to}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive(link.to)
                    ? "bg-[#d4af37]/15 text-[#d4af37] shadow-md shadow-[#d4af37]/20"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleWishlistClick}
            className="relative inline-flex items-center rounded-full border border-slate-700/50 bg-slate-900/50 p-2.5 text-slate-300 transition hover:-translate-y-0.5 hover:border-[#d4af37]/50 hover:text-[#d4af37]"
            aria-label="Wishlist"
          >
            <Heart size={18} />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#d4af37] px-1 text-[10px] font-semibold text-slate-950">
                {wishlistCount}
              </span>
            )}
          </button>

          <Link
            to="/cart"
            className="relative inline-flex items-center rounded-full border border-slate-700/50 bg-slate-900/50 p-2.5 text-slate-300 transition hover:-translate-y-0.5 hover:border-[#d4af37]/50 hover:text-[#d4af37]"
          >
            <ShoppingCart size={18} />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#d4af37] px-1 text-[10px] font-semibold text-slate-950">
                {totalItems}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {authUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setMenuOpen((open) => !open)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700/50 bg-slate-900/50 px-3 py-2 text-sm font-medium text-slate-300 transition hover:-translate-y-0.5 hover:text-[#d4af37]"
                >
                  <UserCircle2 size={18} />
                  Profile
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-3 w-52 overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900 shadow-lg shadow-black/50">
                    <Link to="/profile" className="block px-4 py-3 text-sm text-slate-300 hover:bg-slate-800/50 hover:text-[#d4af37]">My Profile</Link>
                    <Link to="/my-orders" className="block px-4 py-3 text-sm text-slate-300 hover:bg-slate-800/50 hover:text-[#d4af37]">My Orders</Link>
                    <button onClick={handleLogout} className="w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800/50 hover:text-[#d4af37]">Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <Link to="/login" className="rounded-full border border-slate-700/50 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-300 transition hover:-translate-y-0.5 hover:text-[#d4af37]">Login</Link>
                <Link to="/signup" className="rounded-full bg-[#d4af37] px-4 py-2 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-[#e8c547]">Sign up</Link>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/50 text-slate-300 md:hidden hover:text-[#d4af37]"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen && (
          <div className="w-full rounded-3xl border border-slate-700/50 bg-slate-900/50 p-4 shadow-lg shadow-black/30 backdrop-blur-sm md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link key={`${link.label}-${link.to}`} to={link.to} onClick={() => setMenuOpen(false)} className={`rounded-full px-4 py-3 text-sm font-medium transition ${isActive(link.to) ? "bg-[#d4af37]/15 text-[#d4af37]" : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"}`}>
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="rounded-full border border-slate-700/50 px-4 py-3 text-sm font-medium text-slate-300 hover:text-[#d4af37]">Wishlist</Link>
              <Link to="/cart" onClick={() => setMenuOpen(false)} className="rounded-full border border-slate-700/50 px-4 py-3 text-sm font-medium text-slate-300 hover:text-[#d4af37]">Cart</Link>
              {authUser ? (
                <>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="rounded-full border border-slate-700/50 px-4 py-3 text-sm font-medium text-slate-300 hover:text-[#d4af37]">Profile</Link>
                  <button onClick={handleLogout} className="rounded-full border border-slate-700/50 px-4 py-3 text-left text-sm font-medium text-slate-300 hover:text-[#d4af37]">Logout</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded-full bg-[#d4af37] px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-[#e8c547]">Login</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
