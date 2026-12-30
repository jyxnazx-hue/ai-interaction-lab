import React, { useCallback, useEffect, useRef, useState } from "react";

export interface VoiceInputProps {
  selectedImage?: { label: string; src: string } | null;
  selectedText?: string;
  onSend?: (payload: {
    transcript: string;
    hasImage: boolean;
    selectedText: string;
  }) => void;
  onListeningChange?: (listening: boolean) => void;
  /** Silence duration (ms) before automatically sending the spoken transcript */
  autoSendDelayMs?: number;
  className?: string;
}

const DOT_COUNT = 56;

export const VoiceInput: React.FC<VoiceInputProps> = ({
  selectedImage = null,
  selectedText = "",
  onSend,
  onListeningChange,
  autoSendDelayMs = 1600,
  className = "",
}) => {
  const [status, setStatus] = useState<"idle" | "listening" | "paused">("idle");
  const [lines, setLines] = useState<string[]>([]);
  const [interim, setInterim] = useState("");
  const [dotLevels, setDotLevels] = useState<number[]>(() =>
    Array.from({ length: DOT_COUNT }, () => 0)
  );

  const audioCtxRef = useRef(null as AudioContext | null);
  const streamRef = useRef(null as MediaStream | null);
  const analyserRef = useRef(null as AnalyserNode | null);
  const recognitionRef = useRef(null as any);
  const rafRef = useRef(0);
  const autoSendTimerRef = useRef(0);
  const statusRef = useRef<"idle" | "listening" | "paused">("idle");
  const transcriptRef = useRef("");

  statusRef.current = status;
  const hasContext = Boolean(selectedImage) || selectedText.trim().length > 0;
  const fullTranscript = [...lines, interim].filter(Boolean).join(" ").trim();
  transcriptRef.current = fullTranscript;

  const clearAutoSend = () => {
    window.clearTimeout(autoSendTimerRef.current);
  };

  const stopMedia = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearAutoSend();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    analyserRef.current = null;
  }, []);

  const triggerAutoSend = useCallback(() => {
    const text = transcriptRef.current.trim();
    if (!text && !hasContext) return;
    onSend?.({
      transcript: text,
      hasImage: Boolean(selectedImage),
      selectedText,
    });
    stopMedia();
    setStatus("idle");
    onListeningChange?.(false);
    setLines([]);
    setInterim("");
    setDotLevels(Array.from({ length: DOT_COUNT }, () => 0));
  }, [hasContext, onListeningChange, onSend, selectedImage, selectedText, stopMedia]);

  const scheduleAutoSend = useCallback(() => {
    clearAutoSend();
    autoSendTimerRef.current = window.setTimeout(() => {
      if (statusRef.current === "listening" && transcriptRef.current.trim()) {
        triggerAutoSend();
      }
    }, autoSendDelayMs);
  }, [autoSendDelayMs, triggerAutoSend]);

  const startRecognition = useCallback(() => {
    const SpeechRec =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let latestInterim = "";
        const finals: string[] = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const phrase = event.results[i][0].transcript.trim();
          if (!phrase) continue;
          if (event.results[i].isFinal) {
            finals.push(phrase);
          } else {
            latestInterim += (latestInterim ? " " : "") + phrase;
          }
        }
        if (finals.length > 0) {
          setLines((prev) => [...prev, ...finals]);
        }
        setInterim(latestInterim);
        scheduleAutoSend();
      };

      rec.onerror = () => {};
      rec.start();
      recognitionRef.current = rec;
    } catch {
      // ignore startup errors
    }
  }, [scheduleAutoSend]);

  const animateDots = useCallback(() => {
    const freqData = new Uint8Array(64);
    let t = 0;

    const tick = () => {
      const isListening = statusRef.current === "listening";
      if (isListening) t += 0.09;

      if (isListening && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        const next = Array.from({ length: DOT_COUNT }, (_, i) => {
          // Symmetric center-out mapping so the dotted line feels balanced
          const centerDist = Math.abs(i - DOT_COUNT / 2) / (DOT_COUNT / 2);
          const bin = Math.min(
            freqData.length - 1,
            Math.floor(centerDist * 26)
          );
          const raw = freqData[bin] / 255;
          const taper = 1 - centerDist * 0.45;
          return Math.min(1, raw * 1.15 * taper);
        });
        setDotLevels(next);
      } else if (isListening) {
        // Gentle ripple fallback if no microphone is connected
        const next = Array.from({ length: DOT_COUNT }, (_, i) => {
          const centerDist = Math.abs(i - DOT_COUNT / 2) / (DOT_COUNT / 2);
          const envelope = Math.max(0.12, 1 - centerDist * 0.85);
          const wave =
            0.35 +
            0.32 * Math.sin(t * 2.2 + i * 0.34) +
            0.18 * Math.sin(t * 3.5 - i * 0.22);
          return Math.max(0.04, Math.min(1, wave * envelope * 0.85));
        });
        setDotLevels(next);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startListening = useCallback(async () => {
    setStatus("listening");
    onListeningChange?.(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;
    } catch {
      analyserRef.current = null;
    }

    startRecognition();
    animateDots();
  }, [animateDots, onListeningChange, startRecognition]);

  const handleToggle = () => {
    if (status === "idle") {
      startListening();
    } else if (status === "listening") {
      clearAutoSend();
      setStatus("paused");
      onListeningChange?.(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (interim.trim()) {
        setLines((prev) => [...prev, interim.trim()]);
        setInterim("");
      }
    } else {
      setStatus("listening");
      onListeningChange?.(true);
      startRecognition();
      animateDots();
    }
  };

  useEffect(() => {
    return () => {
      stopMedia();
    };
  }, [stopMedia]);

  const trimmedText =
    selectedText.trim().length > 38
      ? `${selectedText.trim().slice(0, 38)}…`
      : selectedText.trim();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={
        status === "listening"
          ? "Listening — click to pause"
          : "Click to start listening"
      }
      onClick={handleToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleToggle();
        }
      }}
      data-listening={status === "listening" ? "true" : "false"}
      data-paused={status === "paused" ? "true" : "false"}
      className={`hai-listening-frame w-full select-none p-3.5 ${className}`}
    >
      {/* Drifting bluish gradient wash strictly INSIDE the frame */}
      <div aria-hidden="true" className="hai-listening-frame-glow" />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Inner rounded prompt / live transcript pill */}
        <div
          className="w-full rounded-[26px] px-5 py-3.5 transition-colors duration-300"
          style={{
            backgroundColor:
              status === "listening" ? "#F4F7FC" : "#EEF1F5",
          }}
        >
          {hasContext && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {selectedImage && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium"
                  style={{
                    backgroundColor: "rgba(202, 220, 249, 0.58)",
                    color: "#0F2D66",
                  }}
                >
                  <img
                    src={selectedImage.src}
                    alt={selectedImage.label}
                    className="h-3.5 w-3.5 rounded-sm object-cover"
                  />
                  {selectedImage.label}
                </span>
              )}
              {trimmedText && (
                <span
                  className="inline-flex max-w-full items-center rounded-full px-2.5 py-0.5 text-[11.5px] italic"
                  style={{
                    backgroundColor: "rgba(202, 220, 249, 0.58)",
                    color: "#0F2D66",
                  }}
                >
                  <span className="truncate">“{trimmedText}”</span>
                </span>
              )}
            </div>
          )}

          <div className="min-h-[28px] space-y-1 text-[19px] leading-[1.45] tracking-[-0.01em]">
            {lines.length === 0 && !interim && (
              <p style={{ color: "#1E222A" }}>
                {status === "listening"
                  ? "Listening…"
                  : status === "paused"
                  ? "Paused"
                  : "What can I help you with?"}
              </p>
            )}

            {lines.map((line, i) => (
              <p
                key={`${i}-${line.slice(0, 6)}`}
                className="hai-transcript-line"
                style={{ color: "#0F2D66" }}
              >
                {line}
              </p>
            ))}

            {interim && (
              <p
                className="hai-transcript-line italic"
                style={{ color: "rgba(15, 45, 102, 0.6)" }}
              >
                {interim}
              </p>
            )}
          </div>
        </div>

        {/* Fine horizontal dotted listening line (lifts subtly with mic audio) */}
        <div
          aria-hidden="true"
          className="flex h-6 w-full items-center justify-between px-4 pb-0.5"
        >
          {dotLevels.map((lvl, i) => {
            const heightPx =
              status === "listening" ? Math.max(2.5, Math.round(2.5 + lvl * 18)) : 2.5;
            return (
              <span
                key={i}
                className="block rounded-full transition-all duration-75"
                style={{
                  width: "2.5px",
                  height: `${heightPx}px`,
                  backgroundColor:
                    status === "listening"
                      ? "rgba(30, 34, 42, 0.68)"
                      : "rgba(30, 34, 42, 0.28)",
                  opacity: status === "listening" ? 0.5 + lvl * 0.5 : 0.75,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
