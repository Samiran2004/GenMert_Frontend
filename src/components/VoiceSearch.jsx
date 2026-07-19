import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { toast } from "react-hot-toast";

export default function VoiceSearch({ onTranscript }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);

  const resetVoiceState = () => {
    setIsListening(false);
    setTranscript("");
    recognitionRef.current = null;
  };

  const createRecognition = () => {
    if (typeof window === "undefined") {
      return null;
    }

    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      return null;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("onstart");
      setIsListening(true);
      setTranscript("");
    };

    recognition.onaudiostart = () => {
      console.log("onaudiostart");
    };

    recognition.onsoundstart = () => {
      console.log("onsoundstart");
    };

    recognition.onspeechstart = () => {
      console.log("onspeechstart");
    };

    recognition.onresult = (event) => {
      console.log("onresult", event);
      const transcriptText = event.results?.[0]?.[0]?.transcript?.trim() || "";

      if (!transcriptText) {
        return;
      }

      console.log("Transcript:", transcriptText);
      setTranscript(transcriptText);
      onTranscript?.(transcriptText);
      setIsListening(false);
      recognition.stop();
    };

    recognition.onspeechend = () => {
      console.log("onspeechend");
    };

    recognition.onsoundend = () => {
      console.log("onsoundend");
    };

    recognition.onaudioend = () => {
      console.log("onaudioend");
    };

    recognition.onend = () => {
      console.log("onend");
      resetVoiceState();
    };

    recognition.onerror = (event) => {
      console.log("onerror", event.error);

      if (event.error === "network") {
        toast.error("Network error. Please check your connection and try again.");
      } else if (event.error === "no-speech") {
        toast.error("No speech detected. Please try again.");
      } else if (event.error === "aborted") {
        toast.error("Voice search was stopped.");
      } else if (event.error === "audio-capture") {
        toast.error("Microphone is not available. Please check your device.");
      } else if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        toast.error("Microphone permission denied. Please allow access and try again.");
      } else {
        toast.error("Voice search failed. Please try again.");
      }

      resetVoiceState();
    };

    return recognition;
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      resetVoiceState();
    };
  }, []);

  const startListening = async () => {
    if (typeof window === "undefined") {
      toast.error("Voice search is not available in this environment.");
      return;
    }

    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      toast.error("Your browser does not support Speech Recognition.");
      return;
    }

    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      resetVoiceState();
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      console.error("Microphone permission error:", error);
      toast.error("Microphone permission denied. Please allow microphone access and try again.");
      return;
    }

    const recognition = createRecognition();

    if (!recognition) {
      toast.error("Your browser does not support Speech Recognition.");
      return;
    }

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("Unable to start recognition", error);
      resetVoiceState();
      toast.error("Unable to start voice search.");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={startListening}
        className={`group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/70 ${
          isListening
            ? "border-[#d4af37] bg-[#d4af37]/20 text-[#d4af37] shadow-[0_0_0_6px_rgba(212,175,55,0.15)] animate-pulse"
            : "border-slate-700/60 bg-slate-900/70 text-slate-300 hover:border-[#d4af37]/60 hover:text-[#d4af37]"
        }`}
        aria-label="Search by voice"
        title="Search by voice"
      >
        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
      </button>

      {isListening && (
        <span className="hidden items-center rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1 text-sm font-medium text-[#d4af37] sm:inline-flex">
          Listening...
        </span>
      )}
    </div>
  );
}
