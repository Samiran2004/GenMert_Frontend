import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { toast } from "react-hot-toast";
import { addToCartAsync } from "../redux/slices/cartSlice";
import heroLogo from "../assets/GenMart-logo.png";
import {
  Mail,
  MapPin,
  Phone,
  Globe2,
  MessageCircle,
  X,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Heart,
  Cpu,
  Package,
  RefreshCcw,
} from "lucide-react";

function CountUp({ end, label, suffix = "" }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1400;
    const increment = Math.max(1, Math.floor(end / (duration / 50)));
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setValue(end);
        clearInterval(timer);
      } else {
        setValue(start);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [end]);

  return (
    <div className="rounded-3xl border border-slate-700/50 bg-slate-900/40 p-6 text-center shadow-2xl shadow-black/30 backdrop-blur-xl">
      <p className="text-4xl font-semibold text-white sm:text-5xl">
        {value.toLocaleString()}
        {suffix}
      </p>
      <p className="mt-2 text-sm uppercase tracking-[0.24em] text-slate-400">{label}</p>
    </div>
  );
}

const featureItems = [
  {
    icon: Truck,
    title: "Fast Delivery",
    desc: "Reliable dispatch and quick fulfillment designed for everyday shopping.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    desc: "Safe checkout flows designed for confidence, privacy, and convenience.",
  },
  {
    icon: RefreshCcw,
    title: "Easy Returns",
    desc: "A customer-first return flow that keeps the shopping experience effortless.",
  },
  {
    icon: Sparkles,
    title: "24/7 Support",
    desc: "Always-on assistance that helps shoppers move forward with confidence.",
  },
];

const featuredCategories = [
  {
    name: "Electronics",
    icon: Cpu,
    accent: "from-blue-500/15 to-cyan-500/5",
  },
  {
    name: "Fashion",
    icon: ShoppingBag,
    accent: "from-pink-500/15 to-rose-500/5",
  },
  {
    name: "Accessories",
    icon: Package,
    accent: "from-emerald-500/15 to-teal-500/5",
  },
  {
    name: "Beauty",
    icon: Sparkles,
    accent: "from-[#d4af37]/20 to-amber-500/5",
  },
];

const testimonials = [
  {
    name: "Ayesha Khan",
    role: "Frequent Shopper",
    review: "GenMart feels premium from the first interaction. It’s clean, fast, and actually fun to browse.",
    tone: "from-violet-500 to-fuchsia-500",
  },
  {
    name: "Aaron Patel",
    role: "Tech Buyer",
    review: "The product previews, cards, and transitions make it feel like a serious e-commerce brand.",
    tone: "from-sky-500 to-cyan-500",
  },
  {
    name: "Priya Sharma",
    role: "Fashion Enthusiast",
    review: "It has the right mix of luxury visuals and practical shopping flow.",
    tone: "from-emerald-500 to-lime-500",
  },
];

const stats = [
  { label: "Customers", value: 100, suffix: "+" },
  { label: "Products", value: 20, suffix: "+" },
  { label: "Orders", value: 12, suffix: "+" },
  { label: "Reviews", value: 20, suffix: "+" },
];

const contactDetails = [
  {
    icon: Mail,
    label: "Email",
    value: "support@genmart.com",
    href: "mailto:support@genmart.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+1 800 746 7428",
    href: "tel:+18007467428",
  },
  {
    icon: MapPin,
    label: "Address",
    value: "Newtown, Kolkata, West Bengal, India",
    href: "https://maps.google.com",
  },
];

const socialLinks = [
  { label: "Website", href: "https://genmart.com", icon: Globe2 },
  { label: "Message", href: "https://x.com", icon: MessageCircle },
  { label: "X", href: "https://x.com", icon: X },
];

const heroVariants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut", staggerChildren: 0.08 },
  },
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

export default function Landing() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedColors, setSelectedColors] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const currentYear = new Date().getFullYear();
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => ({
        left: `${(index * 7.5) % 100}%`,
        top: `${(index * 13.5) % 100}%`,
        delay: `${(index % 5) * 0.6}s`,
        duration: `${10 + (index % 4) * 2}s`,
      })),
    []
  );

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoadingProducts(true);
        const res = await api.get("/products");
        const products = Array.isArray(res.data) ? res.data : res.data?.products || [];
        setFeaturedProducts(products.slice(0, 3));
      } catch (error) {
        console.error(error);
        setFeaturedProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchFeatured();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((current) => (current + 1) % testimonials.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const targetId = location.hash.slice(1);
    const targetElement = document.getElementById(targetId);

    if (!targetElement) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  const formatImage = (image) => {
    if (!image) return "/no-image.png";
    return image.startsWith("http") ? image : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${image}`;
  };

  const handleContactChange = (event) => {
    const { name, value } = event.target;
    setContactForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleContactSubmit = (event) => {
    event.preventDefault();
    toast.success("Thanks for reaching out. We'll get back to you shortly.");
    setContactForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  const handleExplore = () => navigate("/home");
  const handleDeals = () => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });

  const handleAddToCart = async (product) => {
    if (!authUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    const color = selectedColors[product._id] || product.colors?.[0] || "";
    try {
      await dispatch(addToCartAsync({ product, quantity: 1, color })).unwrap();
      toast.success("Added to cart");
    } catch (error) {
      toast.error(error?.message || "Failed to add item");
    }
  };

  const hasPreview = featuredProducts.length > 0;

  const heroHighlights = useMemo(
    () => ["Premium brands", "Fast checkout", "Trusted service"],
    []
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main>
        <section id="home" className="relative overflow-hidden border-b border-white/5 bg-[linear-gradient(180deg,#020617_0%,#070b17_48%,#020617_100%)] scroll-mt-24">
          <div className="absolute inset-0 genmart-grid opacity-40" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(168,85,247,0.22),_transparent_24%),radial-gradient(circle_at_80%_30%,_rgba(14,165,233,0.16),_transparent_22%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.14),_transparent_20%)]" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((particle, index) => (
              <motion.span
                key={index}
                className="genmart-particle absolute h-1 w-1 rounded-full bg-white/70 shadow-[0_0_18px_rgba(255,255,255,0.9)]"
                style={{ left: particle.left, top: particle.top }}
                animate={{ opacity: [0.25, 0.9, 0.25], y: [0, -20, 0], x: [0, 12, 0] }}
                transition={{ duration: Number.parseFloat(particle.duration), repeat: Infinity, delay: Number.parseFloat(particle.delay) }}
              />
            ))}
            <motion.div
              className="genmart-orb absolute left-[8%] top-[12%] h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"
              animate={{ scale: [1, 1.08, 1], x: [0, 18, 0], y: [0, -16, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="genmart-orb absolute right-[6%] top-[20%] h-80 w-80 rounded-full bg-sky-400/15 blur-3xl"
              animate={{ scale: [1, 1.12, 1], x: [0, -14, 0], y: [0, 20, 0] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="genmart-orb absolute bottom-[8%] left-[50%] h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-3xl"
              animate={{ scale: [1, 1.05, 1], y: [0, -18, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
            <motion.div variants={heroVariants} initial="hidden" animate="show" className="max-w-3xl space-y-8">
              <motion.div variants={fadeUpVariants} className="inline-flex items-center gap-3 rounded-full border border-slate-700/50 bg-slate-900/40 px-4 py-2.5 text-sm text-slate-300 shadow-xl shadow-black/20 backdrop-blur-xl">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4af37]/15 text-[#d4af37] shadow-[0_0_25px_rgba(212,175,55,0.35)]">
                  <ShoppingBag size={18} />
                </span>
                <span className="font-semibold tracking-wide text-white">GenMart</span>
                <span className="text-slate-400">Premium Shopping Experience</span>
              </motion.div>

              <motion.div variants={fadeUpVariants} className="space-y-4">
                <p className="text-sm uppercase tracking-[0.32em] text-[#d4af37]/90">✨ Premium Quality • Fast Delivery • Trusted Service</p>
                <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-white sm:text-6xl lg:text-7xl">
                  <span className="bg-gradient-to-r from-white via-[#d4af37] to-[#e8c547] bg-clip-text text-transparent">
                    Everything You Need,
                  </span>
                  <br />
                  All In One Place
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                  Discover premium electronics, fashion, accessories, and beauty essentials with a futuristic shopping experience crafted to impress.
                </p>
              </motion.div>

              <motion.div variants={fadeUpVariants} className="flex flex-col gap-4 sm:flex-row">
                <button
                  onClick={handleExplore}
                  className="inline-flex items-center justify-center rounded-full bg-[#d4af37] px-7 py-4 text-sm font-semibold text-slate-950 shadow-[0_20px_60px_-18px_rgba(212,175,55,0.6)] transition hover:-translate-y-0.5 hover:bg-[#e8c547]"
                >
                  Shop Now
                  <ArrowRight className="ml-3" size={18} />
                </button>
                <button
                  onClick={handleDeals}
                  className="inline-flex items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/40 px-7 py-4 text-sm font-semibold text-white backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-slate-800/50 hover:border-[#d4af37]/50"
                >
                  Explore Deals
                </button>
                {!authUser ? (
                  <>
                    <button
                      onClick={() => navigate("/login")}
                      className="inline-flex items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/40 px-7 py-4 text-sm font-semibold text-white backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-slate-800/50"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => navigate("/signup")}
                      className="inline-flex items-center justify-center rounded-full border border-[#d4af37]/30 bg-slate-900/60 px-7 py-4 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-[#d4af37]/80 hover:bg-slate-800/60"
                    >
                      Signup
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => navigate("/home")}
                    className="inline-flex items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/40 px-7 py-4 text-sm font-semibold text-slate-100 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-slate-800/50"
                  >
                    Browse Products
                  </button>
                )}
              </motion.div>

              <motion.div variants={fadeUpVariants} className="grid gap-3 text-sm text-slate-300 sm:grid-cols-3">
                {heroHighlights.map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                    {item}
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div variants={heroVariants} initial="hidden" animate="show" className="relative flex items-center justify-center">
              <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-[#d4af37]/30 via-transparent to-[#d4af37]/10 blur-3xl" />
              <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-slate-900/40 via-transparent to-slate-800/30 blur-2xl" />
              <div className="relative">
                <motion.div
                  className="rounded-[2.5rem] border-2 border-[#d4af37]/40 bg-gradient-to-br from-slate-900/80 via-slate-950/90 to-slate-900/80 px-6 py-8 shadow-[0_50px_150px_-35px_rgba(212,175,55,0.4)] backdrop-blur-2xl"
                  animate={{ y: [0, -12, 0], rotateZ: [0, 1, -1, 0] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="flex items-center justify-center">
                    <img
                      src={heroLogo}
                      alt="GenMart Logo"
                      className="block h-auto w-full max-w-md object-contain object-position-center filter drop-shadow-[0_0_40px_rgba(212,175,55,0.5)] transition duration-700 hover:drop-shadow-[0_0_60px_rgba(212,175,55,0.8)]"
                    />
                  </div>
                </motion.div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <motion.div
                    whileHover={{ y: -6, rotateX: 4 }}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
                  >
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Trending now</p>
                    <h3 className="mt-2 text-lg font-semibold text-white">Luxury essentials</h3>
                    <p className="mt-2 text-sm text-slate-400">Curated products selected for modern shoppers.</p>
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -6, rotateX: 4 }}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
                  >
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Deal alert</p>
                    <h3 className="mt-2 text-lg font-semibold text-white">Limited-time offers</h3>
                    <p className="mt-2 text-sm text-slate-400">Fresh inventory with a premium presentation.</p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="border-b border-white/5 bg-slate-950/95 py-20" id="stats">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item) => (
                <CountUp key={item.label} end={item.value} label={item.label} suffix={item.suffix} />
              ))}
            </motion.div>
          </div>
        </section>

        <section className="border-b border-slate-800 bg-slate-950 py-20 scroll-mt-24" id="categories">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">Featured Categories</p>
                <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Shop by what you love most.</h2>
              </div>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {featuredCategories.map((category, index) => {
                const Icon = category.icon;
                return (
                  <motion.div
                    key={category.name}
                    variants={fadeUpVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    whileHover={{ y: -8 }}
                    className={`rounded-[2rem] border border-slate-700/50 bg-gradient-to-br ${category.accent} p-6 shadow-xl shadow-black/20 backdrop-blur-xl`}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/50 text-[#d4af37] shadow-lg shadow-black/20">
                      <Icon size={28} />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-white">{category.name}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-300">Premium selections made to match your everyday style.</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="about" className="bg-slate-950/95 py-20 scroll-mt-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
              <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="rounded-[2.5rem] border border-slate-700/50 bg-slate-900/30 p-8 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-10">
                <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">About GenMart</p>
                <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Premium shopping built around clarity, speed, and trust.</h2>
                <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  GenMart brings together curated products, a polished interface, and a frictionless shopping flow so customers can discover, compare, and buy with confidence.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] border border-slate-700/50 bg-slate-950/50 p-5">
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-400">Company introduction</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      We are a modern storefront focused on curated categories, simple navigation, and a brand experience that feels premium from the first click.
                    </p>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-700/50 bg-slate-950/50 p-5">
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-400">Our mission</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      To make online shopping feel effortless, secure, and beautiful for every customer, regardless of device or browsing context.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-5 rounded-[2.5rem] border border-slate-700/50 bg-slate-900/30 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">Why choose GenMart</p>
                  <h3 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">Designed for shoppers who expect more.</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    "Fast dispatch and fulfillment across core categories.",
                    "Secure checkout that keeps customer trust front and center.",
                    "Flexible return flows that stay simple and transparent.",
                    "Real support around the clock for every customer journey.",
                  ].map((item, index) => (
                    <motion.div
                      key={item}
                      variants={fadeUpVariants}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={{ y: -6 }}
                      className="rounded-[1.5rem] border border-slate-700/50 bg-slate-950/75 p-5 text-sm leading-7 text-slate-300 shadow-lg shadow-black/20"
                    >
                      {item}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {featureItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    variants={fadeUpVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    whileHover={{ y: -8 }}
                    className="rounded-[2rem] border border-slate-700/50 bg-slate-900/40 p-6 shadow-xl shadow-black/20 backdrop-blur-xl"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d4af37]/15 text-[#d4af37] shadow-lg shadow-[#d4af37]/10">
                      <Icon size={28} />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-300">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-800 bg-slate-950 py-20" id="products">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">Featured Products Preview</p>
                <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Top picks from the database.</h2>
              </div>
              <button
                onClick={() => navigate("/home")}
                className="hidden items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/40 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:bg-slate-800/50 hover:text-[#d4af37] md:inline-flex"
              >
                View All Products
                <ArrowRight className="ml-2" size={18} />
              </button>
            </div>

            {loadingProducts ? (
              <div className="grid gap-6 lg:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="animate-pulse overflow-hidden rounded-[2rem] border border-slate-700/50 bg-slate-900/40 p-4">
                    <div className="h-80 rounded-[1.5rem] bg-slate-700/30" />
                    <div className="mt-5 space-y-3">
                      <div className="h-4 w-20 rounded-full bg-slate-700/30" />
                      <div className="h-6 w-3/4 rounded-full bg-slate-700/30" />
                      <div className="h-4 w-full rounded-full bg-slate-700/30" />
                      <div className="h-4 w-11/12 rounded-full bg-slate-700/30" />
                    </div>
                  </div>
                ))}
              </div>
            ) : hasPreview ? (
              <div className="grid gap-6 lg:grid-cols-3">
                {featuredProducts.map((product) => (
                  <motion.div
                    key={product._id}
                    whileHover={{ y: -8 }}
                    className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-black/25 backdrop-blur-xl"
                  >
                    <div className="relative h-80 overflow-hidden bg-slate-900/80">
                      <img
                        src={formatImage(product.image)}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                    </div>
                    <div className="space-y-4 p-6">
                      <div className="flex items-center justify-between gap-4 text-slate-400">
                        <span className="text-sm uppercase tracking-[0.2em]">Preview</span>
                        <span className="rounded-full bg-violet-500/15 px-3 py-1 text-sm text-violet-300">{product.category || "Top Pick"}</span>
                      </div>
                      <h3 className="text-2xl font-semibold text-white">{product.name}</h3>
                      <p className="line-clamp-3 text-sm leading-7 text-slate-300">{product.description}</p>
                      <div className="flex items-center justify-between gap-4 text-white">
                        <span className="text-2xl font-semibold">₹{product.price}</span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-200">
                          {product.stock > 0 ? "In stock" : "Sold out"}
                        </span>
                      </div>
                      {product.colors && product.colors.length > 0 && (
                        <div className="flex flex-col gap-1 my-2">
                          <span className="text-xs font-semibold text-slate-400">Available Colors:</span>
                          <div className="flex flex-wrap gap-1">
                            {product.colors.map((c) => {
                              const colorLabel = typeof c === "string" ? c : c?.name || "Unknown";
                              const defaultColor = typeof product.colors[0] === "string" ? product.colors[0] : product.colors[0]?.name || "";
                              const isSelected = (selectedColors[product._id] || defaultColor) === colorLabel;
                              return (
                                <button
                                  key={colorLabel}
                                  type="button"
                                  onClick={() => setSelectedColors(prev => ({ ...prev, [product._id]: colorLabel }))}
                                  className={`px-2.5 py-0.5 text-xs rounded-full border transition-all ${
                                    isSelected
                                      ? "border-violet-400 bg-violet-500/20 text-violet-300 font-bold"
                                      : "border-white/10 bg-transparent text-slate-400 hover:border-white/20"
                                  }`}
                                >
                                  {colorLabel}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex w-full items-center justify-center rounded-full bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-400"
                      >
                        Add To Cart
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-[2rem] border border-white/10 bg-white/5 p-6 text-slate-300 backdrop-blur-xl">
                <RefreshCcw className="animate-spin" size={18} />
                <p>Featured products are unavailable right now, but the store is ready to browse.</p>
              </div>
            )}

            <div className="mt-10 flex justify-center md:hidden">
              <button
                onClick={() => navigate("/home")}
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View All Products
                <ArrowRight className="ml-2" size={18} />
              </button>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-800 bg-slate-950/95 py-20" id="reviews">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-10">
              <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">Customer Reviews</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">What shoppers say about GenMart.</h2>
            </motion.div>

            <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-700/50 bg-slate-900/30 p-4 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="overflow-hidden rounded-[2rem] border border-slate-700/50 bg-slate-950/80 p-6">
                <div className="mx-auto max-w-4xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTestimonial}
                      initial={{ opacity: 0, y: 24, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -18, scale: 0.985 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className="rounded-[1.75rem] border border-slate-700/50 bg-slate-900/50 p-8 text-center shadow-xl shadow-black/20 sm:p-10"
                    >
                      <div className="mx-auto mb-7 flex w-full max-w-md items-center gap-4 rounded-full border border-slate-700/50 bg-slate-900/40 px-4 py-3 text-left backdrop-blur-xl">
                        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${testimonials[activeTestimonial].tone} text-white shadow-lg shadow-black/20`}>
                          {testimonials[activeTestimonial].name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{testimonials[activeTestimonial].name}</p>
                          <p className="truncate text-xs uppercase tracking-[0.2em] text-slate-400">{testimonials[activeTestimonial].role}</p>
                        </div>
                        <div className="ml-auto flex items-center gap-1 text-[#d4af37]">
                          {[0, 1, 2, 3, 4].map((star) => (
                            <Sparkles key={star} size={14} fill="currentColor" />
                          ))}
                        </div>
                      </div>

                      <p className="mx-auto max-w-3xl text-lg leading-8 text-slate-100 sm:text-xl">
                        “{testimonials[activeTestimonial].review}”
                      </p>
                      <p className="mt-2 text-sm text-slate-400">{testimonials[activeTestimonial].role}</p>

                      <div className="mt-8 h-1 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          key={activeTestimonial}
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 4.5, ease: "linear" }}
                          className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-sky-400"
                        />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2">
                {testimonials.map((review, index) => (
                  <button
                    key={review.name}
                    onClick={() => setActiveTestimonial(index)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${index === activeTestimonial ? "w-10 bg-[#d4af37]" : "w-2.5 bg-slate-600 hover:bg-slate-400"}`}
                    aria-label={`Show review from ${review.name}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="border-t border-slate-800 bg-slate-950 py-20 scroll-mt-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-10 max-w-3xl">
              <p className="text-sm uppercase tracking-[0.28em] text-[#d4af37]">Contact GenMart</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Talk to our team, request support, or start a new partnership.</h2>
              <p className="mt-4 text-base leading-8 text-slate-300">
                Reach out with questions about products, orders, or store partnerships. We reply quickly and keep the experience professional from start to finish.
              </p>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <motion.form
                variants={fadeUpVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                onSubmit={handleContactSubmit}
                className="rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-300">
                    <span>Name</span>
                    <input
                      type="text"
                      name="name"
                      value={contactForm.name}
                      onChange={handleContactChange}
                      required
                      className="w-full rounded-2xl border border-slate-700/50 bg-slate-950/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#d4af37]/60"
                      placeholder="Your name"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-300">
                    <span>Email</span>
                    <input
                      type="email"
                      name="email"
                      value={contactForm.email}
                      onChange={handleContactChange}
                      required
                      className="w-full rounded-2xl border border-slate-700/50 bg-slate-950/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#d4af37]/60"
                      placeholder="you@example.com"
                    />
                  </label>
                </div>

                <div className="mt-4 grid gap-4">
                  <label className="space-y-2 text-sm text-slate-300">
                    <span>Subject</span>
                    <input
                      type="text"
                      name="subject"
                      value={contactForm.subject}
                      onChange={handleContactChange}
                      required
                      className="w-full rounded-2xl border border-slate-700/50 bg-slate-950/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#d4af37]/60"
                      placeholder="How can we help?"
                    />
                  </label>

                  <label className="space-y-2 text-sm text-slate-300">
                    <span>Message</span>
                    <textarea
                      name="message"
                      value={contactForm.message}
                      onChange={handleContactChange}
                      required
                      rows={6}
                      className="w-full rounded-3xl border border-slate-700/50 bg-slate-950/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#d4af37]/60"
                      placeholder="Tell us more about your request"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-[#d4af37] px-7 py-4 text-sm font-semibold text-slate-950 shadow-[0_20px_60px_-18px_rgba(212,175,55,0.6)] transition hover:-translate-y-0.5 hover:bg-[#e8c547]"
                >
                  Send Message
                  <Sparkles className="ml-3" size={18} />
                </button>
              </motion.form>

              <div className="grid gap-6">
                <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="rounded-[2.5rem] border border-slate-700/50 bg-slate-900/30 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
                  <div className="inline-flex items-center gap-3 text-white">
                    <span className="flex h-12 w-12 items-center justify-center rounded-3xl border border-[#d4af37]/30 bg-[#d4af37]/15 text-[#d4af37] shadow-lg shadow-[#d4af37]/10">
                      <ShoppingBag size={22} />
                    </span>
                    <div>
                      <p className="text-xl font-semibold">GenMart</p>
                      <p className="text-sm text-slate-500">Premium shopping for modern customers.</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    {contactDetails.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.label}
                          href={item.href}
                          target={item.label === "Address" ? "_blank" : undefined}
                          rel={item.label === "Address" ? "noreferrer" : undefined}
                          className="group rounded-[1.5rem] border border-slate-700/50 bg-slate-950/75 p-4 transition hover:-translate-y-1 hover:border-[#d4af37]/40 hover:bg-slate-900/90"
                        >
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d4af37]/15 text-[#d4af37] transition group-hover:scale-105">
                            <Icon size={20} />
                          </div>
                          <p className="mt-4 text-sm uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
                          <p className="mt-2 text-sm leading-7 text-slate-200">{item.value}</p>
                        </a>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {socialLinks.map((social) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={social.label}
                          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-700/50 bg-slate-900/40 text-slate-200 transition hover:-translate-y-0.5 hover:bg-slate-800/60 hover:text-[#d4af37]"
                        >
                          <Icon size={18} />
                        </a>
                      );
                    })}
                  </div>
                </motion.div>

                <motion.div variants={fadeUpVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="overflow-hidden rounded-[2.5rem] border border-slate-700/50 bg-slate-950/80 shadow-2xl shadow-black/20 backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Map placeholder</p>
                      <p className="mt-1 text-sm text-slate-300">Visit our office or pin our location for a meeting.</p>
                    </div>
                    <MapPin className="text-[#d4af37]" size={22} />
                  </div>
                  <div className="relative min-h-[260px] bg-[radial-gradient(circle_at_20%_20%,rgba(139,92,246,0.24),transparent_26%),radial-gradient(circle_at_80%_30%,rgba(14,165,233,0.18),transparent_22%),linear-gradient(135deg,rgba(15,23,42,0.96),rgba(2,6,23,0.96))]">
                    <div className="absolute inset-0 genmart-grid opacity-20" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/10 text-violet-300 shadow-lg shadow-black/20">
                        <MapPin size={28} />
                      </div>
                      <p className="text-lg font-semibold text-white">Newtown, Kolkata, West Bengal, India</p>
                      <p className="mt-2 max-w-sm text-sm leading-7 text-slate-300">
                        An embedded map can be connected here later without changing the layout.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/5 bg-slate-950 py-12 text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <p>© {currentYear} GenMart. Crafted for premium shopping experiences.</p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate("/home")} className="transition hover:text-white">
                Shop
              </button>
              <button onClick={handleExplore} className="transition hover:text-white">
                Browse Collections
              </button>
              <button onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })} className="transition hover:text-white">
                Reviews
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
