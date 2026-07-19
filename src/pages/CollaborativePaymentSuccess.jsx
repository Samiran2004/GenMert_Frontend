import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function CollaborativePaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const roomId = searchParams.get("roomId");
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    if (!roomId || !sessionId) {
      setErrorMsg("Missing required payment parameters.");
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        await api.post("/collaborative/checkout/stripe-success", {
          roomId,
          sessionId,
        });
        setSuccess(true);
      } catch (err) {
        setErrorMsg(err?.response?.data?.message || "Failed to verify Stripe payment session.");
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [roomId, sessionId]);

  // Countdown timer redirecting to orders page on success or collaborative room on error
  useEffect(() => {
    if (loading) return;
    
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (success) {
            navigate("/my-orders");
          } else {
            navigate(`/collaborative?roomId=${roomId}`);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, success, navigate, roomId]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/10 bg-slate-900/60 p-8 text-center shadow-2xl backdrop-blur-2xl">
        {/* Background glow */}
        <div className="absolute -left-20 -top-20 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute -right-20 -bottom-20 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center py-10"
          >
            <Loader2 className="animate-spin text-violet-400" size={64} />
            <h2 className="mt-6 text-xl font-bold tracking-tight">Verifying Payment</h2>
            <p className="mt-2 text-sm text-slate-400">
              Please wait while we confirm your Stripe checkout session...
            </p>
          </motion.div>
        ) : success ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="py-6"
          >
            <div className="flex justify-center">
              <CheckCircle2 className="text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]" size={72} />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-emerald-400">Payment Successful!</h2>
            <p className="mt-2 text-sm text-slate-300">
              Your order has been placed successfully in the collaborative session.
            </p>
            <div className="mt-8 rounded-[1.25rem] border border-white/5 bg-white/5 p-4 text-xs text-slate-400">
              <p>Room ID: <span className="font-mono text-white">{roomId}</span></p>
              <p className="mt-1">Session ID: <span className="font-mono text-white truncate block">{sessionId}</span></p>
            </div>
            <p className="mt-8 text-sm text-slate-400">
              Redirecting to your orders list in <span className="font-bold text-white text-base">{countdown}</span> seconds...
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="py-6"
          >
            <div className="flex justify-center">
              <XCircle className="text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.3)]" size={72} />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-rose-500">Checkout Failed</h2>
            <p className="mt-2 text-sm text-slate-300">{errorMsg}</p>
            <p className="mt-8 text-sm text-slate-400">
              Redirecting back to the collaborative room in <span className="font-bold text-white text-base">{countdown}</span> seconds...
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
