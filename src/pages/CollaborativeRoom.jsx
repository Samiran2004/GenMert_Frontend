import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { io } from "socket.io-client";
import { toast } from "react-hot-toast";
import api from "../api/axios";
import {
  Activity,
  CheckCircle2,
  CircleDot,
  Clock3,
  Copy,
  Heart,
  Link2,
  Loader2,
  LogIn,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  SkipForward,
  Sparkles,
  ShoppingCart,
  Trash2,
  Users,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ─── Animation variants ───────────────────────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const fadeVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4 } },
};

// ─── Utility helpers ──────────────────────────────────────────────────────────

const formatDate = (value) => {
  if (!value) return "Just now";
  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getAvatarInitials = (name = "Guest") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const getImageUrl = (image) => {
  if (!image) return "/no-image.png";
  return image.startsWith("http") ? image : `${API_BASE}${image}`;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function CollaborativeRoom() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const authUser = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token) || localStorage.getItem("token");

  // ── State ──────────────────────────────────────────────────────────────────
  const [socketStatus, setSocketStatus] = useState("offline");
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [selectedColors, setSelectedColors] = useState({});
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [roomName, setRoomName] = useState("Friday Shopping Crew");
  const [roomDescription, setRoomDescription] = useState("Plan purchases together in real time.");
  const [roomIdInput, setRoomIdInput] = useState("");
  const [inviteCodeInput, setInviteCodeInput] = useState("");
  const [requireConfirmation, setRequireConfirmation] = useState(false);
  const [copied, setCopied] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const [seenMessageIds, setSeenMessageIds] = useState(new Set());
  const [paymentMethod, setPaymentMethod] = useState("COD"); // COD or Stripe

  // ── Refs ───────────────────────────────────────────────────────────────────
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const hasRestoredRef = useRef(false); // prevent double restore on mount
  const lastRestoredRoomIdRef = useRef("");

  useEffect(() => {
    const roomIdParam = searchParams.get("roomId") || "";
    const inviteCodeParam = searchParams.get("inviteCode") || "";

    if (roomIdParam || inviteCodeParam) {
      setRoomIdInput(roomIdParam);
      setInviteCodeInput(inviteCodeParam);
    }
  }, [searchParams]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const currentRoomId = roomState?.room?.roomId || "";
  const inviteCode = roomState?.room?.inviteCode || "";
  const inviteLink = roomState?.room?.inviteLink || "";

  const isOwner = useMemo(() => {
    if (!authUser || !roomState?.room?.owner) return false;
    const ownerId = roomState.room.owner?._id?.toString() || roomState.room.owner?.id?.toString() || "";
    return ownerId === authUser._id?.toString() || ownerId === authUser.id?.toString();
  }, [authUser, roomState?.room?.owner]);

  const participants = (roomState?.room?.participants || []).map((participant) => ({
    ...participant,
    isOnline: participant.isOnline || participant.status === "online",
  }));
  const sharedCartItems = Array.isArray(roomState?.sharedCart)
    ? roomState.sharedCart
    : roomState?.sharedCart?.items || [];

  const getItemColorLabel = (color) => {
    if (!color) return "";
    if (typeof color === "object") return color.name || "";
    return String(color);
  };
  const sharedWishlist = Array.isArray(roomState?.sharedWishlist)
    ? roomState.sharedWishlist
    : roomState?.sharedWishlist?.items || [];
  const messages = roomState?.messages || [];
  const voteSummary = roomState?.voteSummary || {};

  const checkoutStatus = roomState?.room?.checkout?.status || "pending";
  const requireCheckoutConfirmation = roomState?.room?.checkout?.requireConfirmation || false;

  const userApproval = roomState?.room?.checkout?.approvals?.find(
    (a) =>
      a.userId === authUser?._id?.toString() ||
      a.userId === authUser?.id?.toString()
  );

  const showCheckoutApprovalPopup =
    requireCheckoutConfirmation &&
    checkoutStatus === "requested" &&
    !isOwner &&
    !userApproval?.approved;

  const activeProducts = useMemo(() => products.slice(0, 8), [products]);

  // ── Sync room state ────────────────────────────────────────────────────────
  const syncState = useCallback((nextState) => {
    if (!nextState) return;
    setRoomState(nextState);
    if (nextState?.room?.roomId) {
      setSearchParams(
        { roomId: nextState.room.roomId, inviteCode: nextState.room.inviteCode },
        { replace: true }
      );
    }
    // Update seen message IDs
    if (nextState?.messages?.length) {
      setSeenMessageIds((prev) => {
        const next = new Set(prev);
        nextState.messages.forEach((m) => m.id && next.add(m.id));
        return next;
      });
    }
  }, [setSearchParams]);

  const syncStateRef = useRef(syncState);
  syncStateRef.current = syncState;

  // ── Load products ──────────────────────────────────────────────────────────
  useEffect(() => {
    api
      .get("/products")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.products || [];
        setProducts(data);
      })
      .catch(() => {});
  }, []);

  // ── Create socket (once) ───────────────────────────────────────────────────
  useEffect(() => {
    if (!token) return;

    const socket = io(API_BASE, {
      auth: { token },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketStatus("online");
      console.log("[Socket] Connection established successfully!");
    });

    socket.on("disconnect", (reason) => {
      setSocketStatus("offline");
      console.log("[Socket] Disconnected:", reason);
    });
    socket.on("connect_error", (err) => {
      console.error("[Socket] connect_error:", err.message);
    });

    // Full room state update
    socket.on("room:state", (nextState) => {
      console.log("[Socket] Received room:state event for room:", nextState?.room?.roomId);
      syncStateRef.current(nextState);
    });

    // Individual message pushed by server
    socket.on("chat:message", (msg) => {
      setRoomState((prev) => {
        if (!prev) return prev;
        if (msg.id && prev.messages?.some((m) => m.id === msg.id)) return prev;
        return {
          ...prev,
          messages: [...(prev.messages || []), msg],
        };
      });
      // Auto-scroll
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });

    // Typing indicator
    socket.on("chat:typing", ({ userId, username, isTyping }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        if (isTyping) {
          next[userId] = username;
        } else {
          delete next[userId];
        }
        return next;
      });
    });

    // Participant events (toast only — state comes via room:state)
    socket.on("participant:update", ({ type, username }) => {
      if (type === "joined") toast.success(`${username} joined the room`);
      else if (type === "left") toast(`${username} left the room`);
      else if (type === "offline") toast(`${username} went offline`);
    });

    // Checkout events
    socket.on("checkout:request", ({ requestedBy }) => {
      toast.success(`${requestedBy} requested checkout`);
    });
    socket.on("checkout:approve", ({ username }) => {
      toast.success(`${username} approved checkout`);
    });
    socket.on("checkout:reject", ({ username }) => {
      toast.error(`${username} rejected checkout`);
    });
    socket.on("checkout:complete", () => {
      toast.success("Order placed successfully!");
      navigate("/my-orders");
    });

    // Error
    socket.on("room:error", ({ message: errMsg }) => {
      if (errMsg) {
        toast.error(errMsg);
        console.error("[Socket] room:error:", errMsg);
      }
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("room:state");
      socket.off("chat:message");
      socket.off("chat:typing");
      socket.off("participant:update");
      socket.off("checkout:request");
      socket.off("checkout:approve");
      socket.off("checkout:reject");
      socket.off("checkout:complete");
      socket.off("room:error");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, navigate]);

  // ── Emit join-room on socket connect / room change ───────────────────────
  useEffect(() => {
    const socket = socketRef.current;
    if (socket && socketStatus === "online" && currentRoomId) {
      socket.emit("room:join", {
        roomId: currentRoomId,
        inviteCode: inviteCode,
      });
    }
  }, [socketStatus, currentRoomId, inviteCode]);

  // ── Restore room from URL params on first load ─────────────────────────────
  useEffect(() => {
    const roomIdParam = searchParams.get("roomId");
    const inviteCodeParam = searchParams.get("inviteCode");

    if (!token || (!roomIdParam && !inviteCodeParam) || roomState) return;
    if (roomIdParam && lastRestoredRoomIdRef.current === roomIdParam) return;
    if (!roomIdParam && !inviteCodeParam && hasRestoredRef.current) return;

    lastRestoredRoomIdRef.current = roomIdParam || lastRestoredRoomIdRef.current;
    hasRestoredRef.current = true;

    setJoining(true);
    api
      .post("/collaborative/rooms/join", {
        roomId: roomIdParam || undefined,
        inviteCode: inviteCodeParam || undefined,
        socketId: socketRef.current?.id || undefined,
      })
      .then((res) => {
        syncState(res.data.state);
        toast.success("Reconnected to room");
      })
      .catch((err) => {
        toast.error(err?.response?.data?.message || "Failed to restore room");
        setSearchParams({}, { replace: true });
      })
      .finally(() => setJoining(false));
  }, [token, searchParams, roomState, syncState, setSearchParams]);

  // ── Auto-scroll when messages grow ────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const createRoom = async () => {
    try {
      setLoading(true);
      const res = await api.post("/collaborative/rooms", {
        name: roomName,
        description: roomDescription,
        requireConfirmation,
      });
      const state = res.data.state;
      syncState(state);
      toast.success("Room created!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    let rid = roomIdInput.trim();
    let iCode = inviteCodeInput.trim();

    // If user pasted a full invite URL into either field, extract params
    const extractFromPossibleUrl = (value) => {
      if (!value) return null;
      try {
        // Accept plain room id/invite code or full URL
        if (value.includes("/collaborative") || value.startsWith("http")) {
          const parsed = new URL(value.includes("/collaborative") ? value : value);
          const pRoom = parsed.searchParams.get("roomId");
          const pInvite = parsed.searchParams.get("inviteCode");
          return { roomId: pRoom || null, inviteCode: pInvite || null };
        }
      } catch (e) {
        return null;
      }
      return null;
    };

    const leftParsed = extractFromPossibleUrl(rid);
    const rightParsed = extractFromPossibleUrl(iCode);
    if (leftParsed) {
      rid = leftParsed.roomId || rid;
      iCode = leftParsed.inviteCode || iCode;
    }
    if (rightParsed) {
      rid = rightParsed.roomId || rid;
      iCode = rightParsed.inviteCode || iCode;
    }

    if (!rid && !iCode) {
      toast.error("Enter a Room ID, Invite Code, or Invite Link.");
      return;
    }

    try {
      setJoining(true);
      const payload = {};
      if (rid) payload.roomId = rid;
      if (iCode) payload.inviteCode = iCode;
      // include socket id when available so server can mark participant online
      if (socketRef.current?.id) payload.socketId = socketRef.current.id;

      const res = await api.post("/collaborative/rooms/join", payload);
      const state = res.data.state;
      syncState(state);
      toast.success("Joined collaborative room");

      // Join socket room immediately (client-side subscribe)
      const socket = socketRef.current;
      if (socket && socket.connected && state?.room?.roomId) {
        socket.emit("room:join", {
          roomId: state.room.roomId,
          inviteCode: state.room.inviteCode,
        });
      }

      setRoomIdInput("");
      setInviteCodeInput("");
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Failed to join room";
      toast.error(message);
    } finally {
      setJoining(false);
    }
  };

  const leaveRoom = async () => {
    if (!currentRoomId) return;
    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("room:leave", { roomId: currentRoomId });
    }
    try {
      await api.post("/collaborative/leave", { roomId: currentRoomId });
    } catch {
      // ignore
    }
    setRoomState(null);
    setSearchParams({}, { replace: true });
    hasRestoredRef.current = false;
    toast.success("Left the room");
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!currentRoomId) return;
    clearTimeout(typingTimeoutRef.current);
    socketRef.current?.emit("chat:typing", { roomId: currentRoomId, isTyping: true });
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit("chat:typing", { roomId: currentRoomId, isTyping: false });
    }, 2000);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const content = message.trim();
    if (!currentRoomId || !content) return;

    clearTimeout(typingTimeoutRef.current);
    if (socketRef.current?.connected) {
      socketRef.current.emit("chat:typing", { roomId: currentRoomId, isTyping: false });
      socketRef.current.emit("chat:message", { roomId: currentRoomId, content });
      setMessage("");
    } else {
      toast.error("Connection offline. Cannot send message.");
    }
  };

  const updateCart = async (productId, quantity, color = "") => {
    if (!currentRoomId) return;
    if (socketRef.current?.connected) {
      if (quantity > 0) {
        socketRef.current.emit("cart:update", { roomId: currentRoomId, productId, quantity, color });
      } else {
        socketRef.current.emit("cart:remove", { roomId: currentRoomId, productId, color });
      }
    } else {
      try {
        await api.post("/collaborative/cart", { roomId: currentRoomId, productId, quantity, color });
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to update cart");
      }
    }
  };

  const voteOnProduct = async (productId, value) => {
    if (!currentRoomId) return;
    try {
      const res = await api.post("/collaborative/vote", { roomId: currentRoomId, productId, value });
      if (res.data?.state) {
        syncState(res.data.state);
      }
      toast.success("Vote saved");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save vote");
    }
  };

  const saveToWishlist = async (productId) => {
    if (!currentRoomId) return;
    try {
      await api.post(`/collaborative/rooms/${currentRoomId}/wishlist/${productId}`);
      toast.success("Added to shared wishlist");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add to wishlist");
    }
  };

  const requestCheckout = async () => {
    if (!currentRoomId || !isOwner) return;
    if (socketRef.current?.connected) {
      socketRef.current.emit("checkout:request", { roomId: currentRoomId, requireConfirmation });
    } else {
      try {
        await api.post("/collaborative/checkout", {
          roomId: currentRoomId,
          action: "request",
          requireConfirmation,
        });
        toast.success(requireConfirmation ? "Confirmation requested from participants" : "Checkout ready");
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to request checkout");
      }
    }
  };

  const approveCheckout = async () => {
    if (!currentRoomId) return;
    if (socketRef.current?.connected) {
      socketRef.current.emit("checkout:approve", { roomId: currentRoomId });
      toast.success("Checkout approved!");
    } else {
      try {
        await api.post("/collaborative/checkout", { roomId: currentRoomId, action: "approve" });
        toast.success("Checkout approved!");
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to approve");
      }
    }
  };

  const rejectCheckout = async () => {
    if (!currentRoomId) return;
    if (socketRef.current?.connected) {
      socketRef.current.emit("checkout:reject", { roomId: currentRoomId });
      toast.success("Checkout rejected");
    } else {
      try {
        await api.post("/collaborative/checkout", { roomId: currentRoomId, action: "reject" });
        toast.success("Checkout rejected");
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to reject");
      }
    }
  };

  const finalizeCheckout = async () => {
    if (!currentRoomId || !isOwner) return;

    if (paymentMethod === "Stripe") {
      try {
        const loadingToast = toast.loading("Redirecting to payment gateway...");
        const res = await api.post("/collaborative/checkout/stripe-session", { roomId: currentRoomId });
        toast.dismiss(loadingToast);
        if (res.data?.url) {
          window.location.href = res.data.url;
        } else {
          toast.error("Failed to initialize payment session");
        }
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to initiate payment");
      }
    } else if (paymentMethod === "Razorpay") {
      try {
        const loadingToast = toast.loading("Initializing Razorpay...");
        const res = await api.post("/collaborative/checkout/razorpay/create", { roomId: currentRoomId });
        toast.dismiss(loadingToast);
        console.log("Razorpay create response", res.data);
        const responseData = res.data;
        console.log("Razorpay create response", responseData);

        if (!responseData.success || !responseData.order || !responseData.key) {
          console.error("Missing Razorpay order or key", {
            success: responseData.success,
            order: responseData.order,
            key: responseData.key,
            responseData,
          });
          toast.error("Failed to create Razorpay order");
          return;
        }

        // Ensure Razorpay script is loaded
        if (!window.Razorpay) {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          }).catch(() => {
            toast.error("Failed to load Razorpay SDK");
            return;
          });
        }

        const options = {
          key: responseData.key,
          amount: responseData.order.amount,
          currency: responseData.order.currency,
          name: authUser?.name || authUser?.username || "Collaborative Shopper",
          description: "Collaborative Room Payment",
          order_id: responseData.order.id,
          prefill: {
            name: authUser?.name || authUser?.username || "",
            email: authUser?.email || "",
            contact: authUser?.phone || authUser?.contact || "",
          },
          notes: {
            roomId: currentRoomId,
            customerId: authUser?._id || "",
          },
          theme: { color: "#2563eb" },
          handler: async function (response) {
            try {
              const verifyRes = await api.post("/collaborative/checkout/razorpay/verify", {
                roomId: currentRoomId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              if (verifyRes.data?.order) {
                toast.success("Payment successful");
                navigate("/my-orders");
              } else {
                toast.error("Payment verification failed");
              }
            } catch (err) {
              toast.error(err?.response?.data?.message || "Verification failed");
            }
          },
        };

        console.log("Razorpay Options", options);
        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to initiate Razorpay");
      }
    } else {
      if (socketRef.current?.connected) {
        socketRef.current.emit("checkout:complete", { roomId: currentRoomId });
      } else {
        try {
          await api.post("/collaborative/checkout", { roomId: currentRoomId, action: "complete" });
          toast.success("Order placed!");
          navigate("/my-orders");
        } catch (err) {
          toast.error(err?.response?.data?.message || "Failed to finalize");
        }
      }
    }
  };

  const copyInviteLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      toast.success("Invite link copied!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied!");
    } catch {
      toast.error("Unable to copy");
    }
  };

  const voteCountsFor = (productId) => {
    const normalizedId =
      typeof productId === "string"
        ? productId
        : productId?._id?.toString?.() || productId?.id?.toString?.() || "";

    return voteSummary[normalizedId] || voteSummary[productId?.toString?.()] || { like: 0, skip: 0, total: 0 };
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* ── Hero / Room Setup ─────────────────────────────────────────────── */}
        <motion.section
          variants={cardVariants}
          initial="hidden"
          animate="show"
          className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.98))] shadow-2xl shadow-black/40"
        >
          <div className="absolute inset-0 genmart-grid opacity-20" />
          <div className="relative grid gap-8 p-6 lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
            {/* Left: create/join form */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-xl">
                <Sparkles size={16} className="text-violet-300" />
                Collaborative Shopping Studio
                <span className={`rounded-full px-2 py-0.5 text-xs ${socketStatus === "online" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-500/20 text-slate-400"}`}>
                  {socketStatus}
                </span>
              </div>

              <div>
                <h1 className="max-w-3xl text-4xl font-semibold text-white sm:text-5xl">
                  Shop together in a live room with cart sync, voting, chat, and checkout control.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  Create a shared room, invite authenticated friends, and keep everyone aligned while
                  choosing products. All updates sync instantly across the room.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Room name</span>
                  <input
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                    placeholder="Friday Shopping Crew"
                  />
                </label>
                <label className="space-y-2 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Description</span>
                  <input
                    value={roomDescription}
                    onChange={(e) => setRoomDescription(e.target.value)}
                    className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                    placeholder="Plan purchases together"
                  />
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 backdrop-blur-xl">
                <input
                  type="checkbox"
                  checked={requireConfirmation}
                  onChange={(e) => setRequireConfirmation(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-violet-500"
                />
                Require participant confirmation before checkout
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={createRoom}
                  disabled={loading}
                  className="inline-flex items-center justify-center rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? <Loader2 className="mr-2 animate-spin" size={18} /> : <LogIn className="mr-2" size={18} />}
                  Create Room
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/home")}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Back to Shop
                </button>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Join Existing Room</p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">Enter Room ID or Invite Code</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Join a shared shopping room with either the Room ID or invite code from your teammate.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-2 rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-4">
                      <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Room ID</span>
                      <input
                        value={roomIdInput}
                        onChange={(e) => setRoomIdInput(e.target.value)}
                        className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                        placeholder="Paste full invite link, Room ID, or invite code"
                      />
                    </label>
                    <label className="space-y-2 rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-4">
                      <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Invite code</span>
                      <input
                        value={inviteCodeInput}
                        onChange={(e) => setInviteCodeInput(e.target.value)}
                        className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                        placeholder="Paste full invite link, Room ID, or invite code"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={joinRoom}
                      disabled={joining}
                      className="inline-flex items-center justify-center rounded-full bg-slate-900/90 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {joining ? <Loader2 className="mr-2 animate-spin" size={18} /> : <Link2 className="mr-2" size={18} />}
                      Join Room
                    </button>
                    <p className="flex-1 min-w-[220px] text-sm leading-6 text-slate-400">
                      Fill at least one field to join an existing room. No room creation is required.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: room dashboard */}
            <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5 shadow-xl shadow-black/25 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Current room</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">
                    {roomState?.room?.roomName || "No room joined yet"}
                  </h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                  <Users size={20} />
                </div>
              </div>

              {roomState?.room ? (
                <div className="mt-6 space-y-4 text-sm text-slate-300">
                  {/* Room ID + Invite Code */}
                  <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Room ID</p>
                        <p className="mt-1 font-mono font-semibold text-white text-lg">{roomState.room.roomId}</p>
                      </div>
                      <button
                        onClick={() => copyText(roomState.room.roomId)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                      >
                        <Copy size={12} /> Copy ID
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Invite Code</p>
                        <p className="mt-1 font-mono font-semibold text-violet-300 text-lg">{inviteCode}</p>
                      </div>
                      <button
                        onClick={() => copyText(inviteCode)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                      >
                        <Copy size={12} /> Copy Code
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="break-all text-xs text-slate-500 flex-1">{inviteLink}</p>
                      <button
                        onClick={copyInviteLink}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 transition hover:bg-slate-800 shrink-0"
                      >
                        {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                        Copy Link
                      </button>
                    </div>
                  </div>

                  {/* Counts */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Participants</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{roomState.room.participantCount}</p>
                    </div>
                    <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Online</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{roomState.room.onlineCount}</p>
                    </div>
                  </div>

                  {/* Checkout panel */}
                  <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Checkout</p>
                      <ShieldCheck size={16} className="text-emerald-300" />
                    </div>
                    <p className="mt-2 text-slate-200">
                      {requireCheckoutConfirmation ? "Participant confirmation required" : "Owner can finalize directly"}
                    </p>
                    {requireCheckoutConfirmation && (
                      <div className="mt-2 text-xs text-slate-400 space-y-1">
                        <p>
                          Status:{" "}
                          <span className="font-semibold text-violet-300 uppercase">
                            {checkoutStatus}
                          </span>
                        </p>
                        <p>
                          Approvals:{" "}
                          {roomState.room.checkout?.approvals?.filter((a) => a.approved).length || 0} /{" "}
                          {participants.filter((p) => !p.isOwner).length}
                        </p>
                      </div>
                    )}
                    {isOwner && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Payment Method</p>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-violet-500/50"
                        >
                          <option value="COD">💵 Cash on Delivery (COD)</option>
                          <option value="Stripe">💳 Pay with Card (Stripe)</option>
                          <option value="Razorpay">💳 Pay with Razorpay</option>
                        </select>
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {isOwner ? (
                        <>
                          <button
                            onClick={requestCheckout}
                            className="rounded-full bg-violet-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-400"
                          >
                            Request Checkout
                          </button>
                          <button
                            onClick={finalizeCheckout}
                            className="rounded-full border border-white/10 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
                          >
                            Finalize Order
                          </button>
                        </>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={approveCheckout}
                            className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-400"
                          >
                            Approve
                          </button>
                          <button
                            onClick={rejectCheckout}
                            className="rounded-full bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={leaveRoom}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    Leave Room
                  </button>
                </div>
              ) : (
                <div className="mt-6 rounded-[1.5rem] border border-dashed border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-300">
                  Create a room or join with a Room ID / invite code. The live dashboard, chat, and
                  shared cart appear here once connected.
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* ── Room Live Sections ────────────────────────────────────────────── */}
        {roomState?.room && (
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            {/* Left column */}
            <motion.section variants={cardVariants} initial="hidden" animate="show" className="space-y-6">
              {/* Participants */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Participants</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">Who's in the room</h3>
                  </div>
                  <Users className="text-slate-400" size={20} />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {participants.map((p) => {
                    const name = p.username || p.user?.name || "Guest";
                    const uid = p.userId || p.user?._id || name;
                    return (
                      <div
                        key={uid}
                        className="flex items-center gap-3 rounded-[1.25rem] border border-white/10 bg-white/5 p-3"
                      >
                        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 text-sm font-semibold text-white">
                          {getAvatarInitials(name)}
                          <span
                            className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-slate-950 ${
                              p.isOnline ? "bg-emerald-400" : "bg-slate-500"
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{name}</p>
                          <p className="truncate text-xs uppercase tracking-[0.18em] text-slate-500">
                            {p.isOwner ? "owner" : "member"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shared Cart */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Shared cart</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">Everyone sees the same cart</h3>
                  </div>
                  <ShoppingCart className="text-slate-400" size={20} />
                </div>

                <div className="mt-5 space-y-3">
                  {sharedCartItems.length > 0 ? (
                    sharedCartItems.map((item) => {
                      const product = item.product || {};
                      const pid = product._id || item.productId;
                      const itemColorLabel = getItemColorLabel(item.color);
                      return (
                        <div
                          key={`${pid}-${itemColorLabel}`}
                          className="flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={getImageUrl(product.image)}
                              alt={product.name}
                              className="h-16 w-16 rounded-2xl object-cover"
                            />
                            <div>
                              <p className="font-medium text-white">{product.name}</p>
                              <div className="flex items-center gap-2">
                                <p className="text-sm text-slate-400">₹{product.price}</p>
                                {itemColorLabel && (
                                  <span className="badge badge-sm badge-secondary font-semibold">{itemColorLabel}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateCart(pid, Math.max(1, item.quantity - 1), getItemColorLabel(item.color))}
                              className="rounded-full border border-white/10 bg-slate-900/80 p-2 text-slate-200 transition hover:bg-slate-800"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="min-w-12 text-center text-sm font-semibold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCart(pid, item.quantity + 1, getItemColorLabel(item.color))}
                              className="rounded-full border border-white/10 bg-slate-900/80 p-2 text-slate-200 transition hover:bg-slate-800"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              onClick={() => updateCart(pid, 0, getItemColorLabel(item.color))}
                              className="rounded-full border border-white/10 bg-rose-500/15 p-2 text-rose-300 transition hover:bg-rose-500/25"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-white/5 p-6 text-sm text-slate-400">
                      No shared cart items yet. Add products from the catalog below.
                    </div>
                  )}
                </div>
              </div>

              {/* Product Votes */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Product votes</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">Like or skip in real time</h3>
                  </div>
                  <Heart className="text-slate-400" size={20} />
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {activeProducts.map((product) => {
                    const votes = voteCountsFor(product._id);
                    return (
                      <motion.div
                        key={product._id}
                        variants={fadeVariants}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        whileHover={{ y: -6 }}
                        className="group overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/5"
                      >
                        <div className="relative h-56 overflow-hidden">
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                            <span className="rounded-full bg-black/50 px-3 py-1 backdrop-blur-xl">
                              ₹{product.price}
                            </span>
                            <span className="rounded-full bg-violet-500/80 px-3 py-1 backdrop-blur-xl">
                              {product.category}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-3 p-4">
                          <div>
                            <h4 className="text-lg font-semibold text-white">{product.name}</h4>
                            <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-400">
                              {product.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-emerald-300">
                              {votes.like} likes
                            </span>
                            <span className="rounded-full bg-amber-500/15 px-2 py-1 text-amber-300">
                              {votes.skip} skips
                            </span>
                            <span className="rounded-full bg-slate-800 px-2 py-1 text-slate-200">
                              {votes.total} votes
                            </span>
                          </div>
                          {product.colors && product.colors.length > 0 && (
                            <div className="flex flex-col gap-1 my-1">
                              <span className="text-xs font-semibold text-slate-400">Select Color:</span>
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
                                      className={`px-2 py-0.5 text-xs rounded-full border transition-all ${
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
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => voteOnProduct(product._id, "like")}
                              className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-400"
                            >
                              <Heart className="mr-2" size={16} /> Like
                            </button>
                            <button
                              onClick={() => voteOnProduct(product._id, "skip")}
                              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-slate-900/80 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                            >
                              <SkipForward className="mr-2" size={16} /> Skip
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                const selColor =
                                  selectedColors[product._id] ||
                                  (typeof product.colors?.[0] === "string"
                                    ? product.colors[0]
                                    : product.colors?.[0]?.name || "");
                                updateCart(product._id, 1, selColor);
                              }}
                              className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-400"
                            >
                              Add To Cart
                            </button>
                            <button
                              onClick={() => saveToWishlist(product._id)}
                              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                            >
                              Wishlist
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.section>

            {/* Right column */}
            <motion.aside variants={cardVariants} initial="hidden" animate="show" className="space-y-6">
              {/* Live Chat */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center gap-3">
                  <MessageCircle className="text-violet-300" size={20} />
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Live chat</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">Talk while you shop</h3>
                  </div>
                </div>

                <div className="mt-5 max-h-[360px] space-y-3 overflow-y-auto pr-1">
                  {messages.length > 0 ? (
                    messages.map((entry, idx) => (
                      <div
                        key={entry.id || idx}
                        className="rounded-[1.25rem] border border-white/10 bg-white/5 p-3"
                      >
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span className="font-medium text-white">
                            {entry.senderName || entry.sender?.name || "Guest"}
                          </span>
                          <span>{formatDate(entry.createdAt)}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-300">{entry.content}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[1.25rem] border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                      Start the conversation with the group.
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {Object.values(typingUsers).length > 0 && (
                  <p className="animate-pulse px-3 mb-2 text-xs text-violet-300">
                    {Object.values(typingUsers).join(", ")}{" "}
                    {Object.values(typingUsers).length === 1 ? "is" : "are"} typing...
                  </p>
                )}

                <form
                  onSubmit={sendMessage}
                  className="mt-4 flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-white/5 p-3"
                >
                  <input
                    value={message}
                    onChange={handleTyping}
                    className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                    placeholder="Send a message to the room"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-violet-500 text-white transition hover:bg-violet-400"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>

              {/* Shared Wishlist */}
              {sharedWishlist.length > 0 && (
                <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                  <div className="flex items-center gap-3">
                    <Heart className="text-violet-300" size={20} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Shared wishlist</p>
                      <h3 className="mt-1 text-xl font-semibold text-white">Saved by the group</h3>
                    </div>
                  </div>
                  <div className="mt-5 space-y-3">
                    {sharedWishlist.map((item, idx) => {
                      const product = item.product || {};
                      return (
                        <div
                          key={item.productId || idx}
                          className="flex items-center gap-3 rounded-[1.25rem] border border-white/10 bg-white/5 p-3"
                        >
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-white">{product.name}</p>
                            <p className="text-xs text-slate-400">₹{product.price}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Room Details */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center gap-3">
                  <Clock3 className="text-violet-300" size={20} />
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-violet-300">Room details</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">Connection status</h3>
                  </div>
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <p className="flex items-center justify-between rounded-[1rem] border border-white/10 bg-white/5 px-4 py-3">
                    <span>Room owner</span>
                    <span className="text-white">{roomState?.room?.ownerName || roomState?.room?.owner?.name || "—"}</span>
                  </p>
                  <p className="flex items-center justify-between rounded-[1rem] border border-white/10 bg-white/5 px-4 py-3">
                    <span>Checkout mode</span>
                    <span className="text-white">{requireCheckoutConfirmation ? "Consensus" : "Owner only"}</span>
                  </p>
                  <p className="flex items-center justify-between rounded-[1rem] border border-white/10 bg-white/5 px-4 py-3">
                    <span>Socket</span>
                    <span className={socketStatus === "online" ? "text-emerald-300" : "text-slate-400"}>
                      {socketStatus}
                    </span>
                  </p>
                  <p className="flex items-center justify-between rounded-[1rem] border border-white/10 bg-white/5 px-4 py-3">
                    <span>Activity feed</span>
                    <span className="text-white flex items-center gap-1">
                      <CircleDot size={12} className="text-violet-300" /> Live
                    </span>
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        )}

        {/* How it works (no room) */}
        {!roomState?.room && (
          <motion.section
            variants={fadeVariants}
            initial="hidden"
            animate="show"
            className="mt-6 rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 text-slate-300 shadow-xl shadow-black/20"
          >
            <p className="text-sm uppercase tracking-[0.25em] text-violet-300">How it works</p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                "Create a room and share the Room ID or invite code with authenticated users.",
                "Everyone can chat, vote, and see shared cart and wishlist updates in real time.",
                "Only the owner can finalize checkout after optional participant confirmations.",
              ].map((step) => (
                <div
                  key={step}
                  className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 leading-7 text-slate-300"
                >
                  {step}
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </main>

      {/* ── Checkout Approval Modal ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showCheckoutApprovalPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/10 text-violet-300">
                  <ShieldCheck size={32} />
                </div>
                <h3 className="text-2xl font-semibold text-white">Approve Checkout?</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  The room owner has requested checkout approval. Do you approve the items in the
                  shared cart?
                </p>
                <div className="flex w-full gap-3 pt-4">
                  <button
                    onClick={approveCheckout}
                    className="flex-1 rounded-full bg-emerald-500 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                  >
                    Approve
                  </button>
                  <button
                    onClick={rejectCheckout}
                    className="flex-1 rounded-full bg-rose-500 py-3 text-sm font-semibold text-white transition hover:bg-rose-400"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
